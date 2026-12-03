<?php
// Standalone WordPress boundary fixture: no real users, email, storage or HTTP.
define('ABSPATH', __DIR__);
$person = (object) ['ID' => 82, 'display_name' => 'admin', 'user_email' => ''];
$loggedIn = true; $canEdit = true; $updates = [];
class WP_REST_Request {
    public function __construct(private $params = []) {}
    public function get_param($key) { return $this->params[$key] ?? null; }
}
class WP_Error { public function get_error_message() { return 'That email address is already in use.'; } }
function is_user_logged_in() { return $GLOBALS['loggedIn']; }
function wp_get_current_user() { return $GLOBALS['person']; }
function get_current_user_id() { return $GLOBALS['person']->ID; }
function current_user_can($cap, $id) { return $GLOBALS['canEdit'] && $cap === 'edit_user' && $id === 82; }
function is_email($email) { return filter_var($email, FILTER_VALIDATE_EMAIL); }
function sanitize_text_field($text) { return trim(strip_tags($text)); }
function is_wp_error($value) { return $value instanceof WP_Error; }
function wp_update_user($data) {
    if ($data['user_email'] === 'taken@example.test') return new WP_Error;
    $GLOBALS['updates'][] = $data;
    $GLOBALS['person']->user_email = $data['user_email'];
    $GLOBALS['person']->display_name = $data['display_name'];
    return 82;
}
require dirname(__DIR__) . '/includes/identity.php';
require dirname(__DIR__) . '/includes/service.php';
use FeedbackPress\Identity;
function check($ok, $why) { if (!$ok) throw new RuntimeException($why); }
function rejected($fn, $code = null) {
    try { $fn(); } catch (RuntimeException|InvalidArgumentException $e) { if ($code !== null) check($e->getCode() === $code, 'Wrong rejection code'); return; }
    throw new RuntimeException('Invalid operation was accepted');
}
check(Identity::needsProfile(), 'Blank email trusted');
rejected(fn() => Identity::request(new WP_REST_Request), 403);
rejected(fn() => FeedbackPress\Service::http('GET', 'https://example.test', '', null, '', true), 403);
foreach (['invalid', ''] as $email) rejected(fn() => Identity::completeProfile(new WP_REST_Request(['author' => 'Reviewer', 'author_email' => $email])));
rejected(fn() => Identity::completeProfile(new WP_REST_Request(['author' => ' ', 'author_email' => 'valid@example.test'])));
rejected(fn() => Identity::completeProfile(new WP_REST_Request(['author' => 'Reviewer', 'author_email' => 'taken@example.test'])));
check(!$updates, 'Invalid input changed the account');
$loggedIn = false; rejected(fn() => Identity::completeProfile(new WP_REST_Request), 403);
$loggedIn = true; $canEdit = false; rejected(fn() => Identity::completeProfile(new WP_REST_Request), 403); $canEdit = true;
check(Identity::completeProfile(new WP_REST_Request(['author' => ' Reviewer ', 'author_email' => 'Reviewer@Example.test', 'ID' => 1])) === ['saved' => true], 'Completion failed');
check($updates === [['ID' => 82, 'display_name' => 'Reviewer', 'user_email' => 'reviewer@example.test']], 'Changed another account or unrequested fields');
check(!Identity::needsProfile() && Identity::native()['name'] === 'Reviewer', 'Valid profile not recognized');
rejected(fn() => Identity::completeProfile(new WP_REST_Request), 409);
$person->user_email = 'invalid'; check(Identity::needsProfile(), 'Malformed email trusted');
$loggedIn = false; check(!Identity::needsProfile(), 'Guest entered native completion');
echo "PASS incomplete WordPress profile validation, current-user-only updates, authorization, duplicate email recovery and pre-HTTP actor guard.\n";
