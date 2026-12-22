<?php
// Standalone gateway contract: no WordPress database, network or delivery.
namespace {
    define('ABSPATH', __DIR__);
    class WP_Error { public function __construct(public $code, public $message, public $data) {} }
    class WP_REST_Request implements \ArrayAccess {
        public function __construct(private array $params, private array $headers = []) {}
        public function get_param($key) { return $this->params[$key] ?? null; }
        public function has_param($key) { return array_key_exists($key, $this->params); }
        public function get_header($key) { return $this->headers[strtolower($key)] ?? ''; }
        public function offsetExists($offset): bool { return isset($this->params[$offset]); }
        public function offsetGet($offset): mixed { return $this->get_param($offset); }
        public function offsetSet($offset, $value): void { $this->params[$offset] = $value; }
        public function offsetUnset($offset): void { unset($this->params[$offset]); }
    }
    $GLOBALS['native'] = (object) ['user_email' => 'owner@example.test', 'display_name' => 'Native Owner'];
    $GLOBALS['routes'] = []; $GLOBALS['throttles'] = 0;
    function register_rest_route($ns, $path, $route) { $GLOBALS['routes'][$path][$route['methods'] === 'POST' ? 'POST' : 'other'] = $route; }
    function add_filter(...$args) {}
    function is_user_logged_in() { return (bool) $GLOBALS['native']; }
    function wp_get_current_user() { return $GLOBALS['native']; }
    function get_current_user_id() { return 7; }
    function current_user_can(...$args) { return is_user_logged_in(); }
    function is_email($email) { return filter_var($email, FILTER_VALIDATE_EMAIL); }
    function is_wp_error($value) { return $value instanceof WP_Error; }
    function get_transient($key) { return 0; }
    function set_transient(...$args) { $GLOBALS['throttles']++; }
    function wp_salt() { return 'fixture'; }
    function get_users($args) { return []; }
}
namespace FeedbackPress {
    function settings() { return ['mode' => 'everyone']; }
    function bound() { return true; }
    class Admin { public static function routes($route) {} }
    class ReviewAccess { public static function routes($route) {} }
    class Email_Verification { public static function current() { return ['name' => 'Verified Guest', 'email' => 'owner@example.test']; } }
    class Service {
        public static array $sent = [];
        public static function ensureConnection() {}
        public static function connection() { return ['project' => 'fixture']; }
        public static function uuid($key) { return $key === 'fixture-key'; }
        public static function request($method, $path, $body, $key, $actor = false) { self::$sent[] = compact('method', 'path', 'body', 'key', 'actor'); return $body; }
        public static function view($body) { return $body; }
    }
}
namespace {
    require dirname(__DIR__) . '/includes/identity.php';
    require dirname(__DIR__) . '/includes/api.php';
    use FeedbackPress\API;
    use FeedbackPress\Identity;
    use FeedbackPress\Service;
    API::routes();
    $check = function ($ok, $message) { if (!$ok) throw new \RuntimeException($message); };
    $create = $GLOBALS['routes']['/issues']['POST'];
    $params = ['title' => 'Private draft', 'body' => 'Private body', 'visibility' => 'private', 'path' => '/', 'target' => ['selector' => '', 'x' => .5, 'y' => .5], 'author_email' => 'forged@example.test', 'actor' => ['email' => 'forged@example.test'], 'mentions' => [['id' => 'forged', 'start' => 0, 'end' => 1]]];
    $headers = ['idempotency-key' => 'fixture-key', 'x-feedbackpress-expected-actor' => Identity::id('owner@example.test')];
    $request = new WP_REST_Request($params, $headers);
    $check($create['permission_callback']($request) === true, 'Native owner denied');
    $body = $create['callback']($request);
    $check($body['visibility'] === 'private' && $body['mentions'] === [], 'Private intent/mention exclusion lost');
    $check($body['author'] === ['name' => 'Native Owner', 'email' => 'owner@example.test'] && !isset($body['actor']), 'Browser actor trusted');
    $check($GLOBALS['throttles'] === 1, 'One create should consume one throttle slot');
    $GLOBALS['native']->user_email = 'changed@example.test';
    $check(is_wp_error($create['permission_callback']($request)), 'Changed actor accepted old draft');
    $GLOBALS['native'] = null;
    $guest = new WP_REST_Request($params, ['idempotency-key' => 'fixture-key']);
    $check(is_wp_error($create['permission_callback']($guest)), 'Verified guest gained private creation from matching email');
    $check(count(Service::$sent) === 1, 'Rejected private writes reached service');
    $GLOBALS['native'] = (object) ['user_email' => 'owner@example.test', 'display_name' => 'Native Owner'];
    $invalid = $create['callback'](new WP_REST_Request(array_replace($params, ['visibility' => 'public']), $headers));
    $check(is_wp_error($invalid), 'Invalid visibility accepted');
    unset($params['visibility']); $params['mentions'] = [];
    $shared = $create['callback'](new WP_REST_Request($params, $headers));
    $check(!isset($shared['visibility']), 'Default shared creation changed');
    $route = $GLOBALS['routes']['/issues/(?P<id>[a-f0-9-]{36})/manage']['POST'];
    $url = new WP_REST_Request(['id' => 'issue-id', 'revision' => '12', 'action' => 'url', 'path' => '/new/?a=two%20words&a=three', 'actor' => ['email' => 'forged@example.test']], $headers);
    $check($route['permission_callback']($url) === true, 'Owner URL write denied');
    $route['callback']($url); $sent = end(Service::$sent);
    $check($sent['actor'] === true && $sent['path'] === '/issues/issue-id/manage' && $sent['body'] === ['revision' => 12, 'action' => 'url', 'path' => '/new/?a=two%20words&a=three'], 'Revisioned owner URL payload changed or trusted browser actor');
    echo "PASS Native owner private create, guest/spoof/changed-actor denial, shared default, mention exclusion and revisioned URL gateway.\n";
}
