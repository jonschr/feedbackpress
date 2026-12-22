<?php
namespace FeedbackPress;
defined('ABSPATH') || exit;
final class API {
    const MAX_FILE = 15 * 1024 * 1024;
    const UPLOAD_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/heic', 'image/heif', 'image/avif', 'image/tiff', 'image/bmp', 'application/pdf', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv', 'text/tab-separated-values', 'application/vnd.oasis.opendocument.spreadsheet', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];
    const STATUSES = ['todo', 'needs_info', 'doing', 'review', 'done'];
    const ORDERS = ['created_asc', 'created_desc', 'updated_asc', 'updated_desc', 'completed_asc', 'completed_desc'];
    public static function error(string $message, int $status = 400, string $code = 'feedbackpress', int $retryAfter = 0): \WP_Error { return new \WP_Error($code, $message, ['status' => $status] + ($retryAfter > 0 ? ['retry_after' => $retryAfter] : [])); }
    public static function can_view(): bool { $m = settings()['mode']; if (!($m === 'everyone' || ($m === 'admins' && (current_user_can('manage_options') || ReviewAccess::member() || ReviewAccess::grant())))) return false; try { Service::ensureConnection(); } catch (\Throwable $e) { return false; } return bound(); }
    public static function read($r = null) { if ($r && $r->get_header('origin')) { $home = wp_parse_url(home_url()); $origin = $home['scheme'] . '://' . $home['host'] . (isset($home['port']) ? ':' . $home['port'] : ''); if ($r->get_header('origin') !== $origin) return self::error('Open feedback on this site.', 403); } if ($r && $r->get_header('x-feedbackpress-network') && $r->get_header('x-feedbackpress-network') !== (Service::connection()['project'] ?? '')) return self::error('The project changed. Reload this page.', 409); return !self::can_view() ? self::error('Feedback is unavailable.', 403) : (Identity::needsProfile() ? self::error('Enter your name and a valid email address to complete your WordPress profile.', 403, 'profile_required') : true); }
    public static function write(\WP_REST_Request $r, bool $requireIdentity = true) {
        if (!self::can_view()) return self::error('Feedback is unavailable.', 403);
        if ($requireIdentity && Identity::needsProfile()) return self::error('Enter your name and a valid email address to complete your WordPress profile.', 403, 'profile_required');
        $actor = (string) $r->get_header('x-feedbackpress-expected-actor');
        if ($actor && (!is_user_logged_in() || !hash_equals(Identity::id(wp_get_current_user()->user_email), $actor))) return self::error('Your WordPress identity changed. Reload this page to continue.', 409);
        if ($r->get_header('x-feedbackpress-network') && $r->get_header('x-feedbackpress-network') !== (Service::connection()['project'] ?? '')) return self::error('The project changed. Reload before saving.', 409);
        if ($requireIdentity && !is_user_logged_in() && !Email_Verification::current()) return self::error('Verify your email before leaving feedback.', 403, 'email_verification_required');
        if (!$r->get_header('origin') && (current_user_can('manage_options') || (defined('WP_CLI') && WP_CLI) || did_action('application_password_did_authenticate'))) return self::throttle();
        $home = wp_parse_url(home_url()); $expected = $home['scheme'] . '://' . $home['host'] . (isset($home['port']) ? ':' . $home['port'] : '');
        if (($r->get_header('origin') && $r->get_header('origin') !== $expected) || !wp_verify_nonce($r->get_header('x-wp-nonce'), 'wp_rest')) return self::error('Refresh the page before saving.', 403);
        return self::throttle();
    }
    public static function throttle() {
        $now = time(); $logged_in = is_user_logged_in();
        $actor = $logged_in ? 'user:' . get_current_user_id() : 'ip:' . sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
        $scope = (Service::connection()['project'] ?? '') . ':' . $actor . ':' . intdiv($now, 60);
        $key = 'fp_changes_' . hash_hmac('sha256', $scope, wp_salt()); $count = (int) get_transient($key);
        if ($count >= ($logged_in ? 600 : 120)) {
            $retry = 60 - $now % 60;
            return new \WP_Error('feedbackpress_rate_limited', sprintf('Too many changes at once. Try again in %d seconds.', $retry), ['status' => 429, 'retry_after' => $retry]);
        }
        set_transient($key, $count + 1, 120); return true;
    }
    public static function hosting_auth(bool $is_api): bool {
        $path = rawurldecode(sanitize_text_field(wp_unslash($_SERVER['REQUEST_URI'] ?? '')));
        return str_contains($path, 'feedbackpress/v1/') && (isset($_SERVER['HTTP_X_WP_NONCE']) || str_contains($path, 'feedbackpress/v1/review-session')) ? false : $is_api;
    }
    public static function invalidatePolls(): void { update_option('feedbackpress_poll_generation_v1', wp_generate_uuid4(), false); }
    public static function poll(string $path, callable $read) {
        $c = Service::ensureConnection();
        $scope = [$c, Service::home(), get_current_user_id(), strtolower(trim(wp_get_current_user()->user_email)), settings()['mode'], is_user_logged_in() ? '' : ReviewAccess::cookie(), is_user_logged_in() ? '' : (Email_Verification::current($c)['email'] ?? '')];
        $generation = get_option('feedbackpress_poll_generation_v1', '');
        $key = 'fp_poll_' . hash_hmac('sha256', wp_json_encode([$scope, strtok($path, '?')]), wp_salt());
        $cachedRead = function () use ($key, $generation, $path) {
            $cached = get_transient($key);
            return is_array($cached) && ($cached['generation'] ?? null) === $generation && ($cached['path'] ?? null) === $path ? $cached['data'] : null;
        };
        if (is_array($cached = $cachedRead())) return $cached;
        $lock = $key . '_' . substr(hash('sha256', $generation . $path), 0, 16) . '_lock'; $owner = wp_generate_uuid4();
        wp_cache_delete($lock, 'options'); $old = get_option($lock, []);
        if ($old && ($old['expires'] ?? 0) < time()) delete_option($lock);
        if (!add_option($lock, ['owner' => $owner, 'expires' => time() + 120], '', false)) {
            for ($n = 0; $n < 20; $n++) {
                usleep(100000);
                if (is_array($cached = $cachedRead())) return $cached;
            }
            throw new \RuntimeException('Feedback is already refreshing. Try again shortly.', 503);
        }
        try {
            // Another request may have filled the cache just before this lock was acquired.
            if (is_array($cached = $cachedRead())) return $cached;
            $data = $read();
            // Oversized payloads bypass caching rather than expanding the per-reviewer storage bound.
            if (is_array($data) && strlen(wp_json_encode($data)) <= 2 * 1024 * 1024) set_transient($key, ['generation' => $generation, 'path' => $path, 'data' => $data], 60);
            return $data;
        } finally {
            wp_cache_delete($lock, 'options');
            if ((get_option($lock, [])['owner'] ?? '') === $owner) delete_option($lock);
        }
    }
    public static function mentions(\WP_REST_Request $r): array {
        $mentions = $r->get_param('mentions') ?? [];
        if (!is_array($mentions) || count($mentions) > 20) throw new \InvalidArgumentException('Choose up to 20 people to mention.');
        if (!$mentions) return [];
        $users = [];
        foreach (get_users(['fields' => ['display_name', 'user_email']]) as $u) $users[Identity::id($u->user_email)] = $u;
        return array_map(function ($m) use ($users) {
            if (!is_array($m)) throw new \InvalidArgumentException('Invalid mention.');
            $clean = array_intersect_key($m, array_flip(['id', 'start', 'end']));
            if (isset($users[$m['id'] ?? ''])) {
                $u = $users[$m['id']];
                $clean += ['name' => $u->display_name, 'email' => $u->user_email];
            }
            return $clean;
        }, $mentions);
    }
    public static function routes(): void {
        $route = function ($path, $methods, $callback, $permission = null) {
            register_rest_route('feedbackpress/v1', $path, ['methods' => $methods, 'permission_callback' => $permission ?? [self::class, 'write'], 'callback' => function ($r) use ($callback) {
                try { return $callback($r); } catch (\Throwable $e) { $status = (int) $e->getCode(); return self::error($e->getMessage(), $status >= 400 && $status <= 599 ? $status : 400, $e instanceof RemoteError ? $e->remoteCode : 'feedbackpress', $e instanceof RemoteError ? $e->retryAfter : 0); }
            }]);
        };
        $read = [self::class, 'read']; $id = '/issues/(?P<id>[a-f0-9-]{36})';
        $route('/agent-guidance', 'GET', [Agent::class, 'guidance'], $read);
        $route('/review-access', 'GET', fn() => self::poll('/review-access', fn() => Service::request('GET', '/review-access')), $read);
        $route('/review-access', 'POST', fn($r) => Service::request('POST', '/review-access', ['paused' => $r->get_param('paused')]), fn($r) => self::privateWrite($r));
        $route('/issues', 'GET', [self::class, 'listing'], $read);
        $route('/issues', 'POST', function ($r) {
            $body = ['title' => $r->get_param('title'), 'body' => $r->get_param('body') ?? '', 'mentions' => self::mentions($r), 'path' => $r->get_param('path'), 'target' => $r->get_param('target'), 'status' => $r->get_param('status') ?? 'todo', 'author' => Identity::request($r)];
            if ($r->has_param('visibility')) {
                $visibility = $r->get_param('visibility');
                if (!in_array($visibility, ['shared', 'private'], true)) throw new \InvalidArgumentException('Choose shared or private visibility.');
                if ($visibility === 'private') {
                    $body['mentions'] = [];
                }
                $body['visibility'] = $visibility;
            }
            return Service::view(Service::request('POST', '/issues', $body, self::key($r)));
        }, fn($r) => $r->get_param('visibility') === 'private' ? self::privateWrite($r) : self::write($r));
        $route($id, 'GET', fn($r) => Service::view(Service::request('GET', '/issues/' . $r['id'])), $read);
        foreach (['status', 'target'] as $action) $route($id . '/' . $action, 'POST', fn($r) => Service::view(Service::request('PATCH', '/issues/' . $r['id'] . '/' . $action, ['revision' => (int) $r->get_param('revision'), $action => $r->get_param($action)], self::key($r))));
        $route($id . '/replies', 'POST', function ($r) {
            $raw = Service::request('POST', '/issues/' . $r['id'] . '/replies', ['revision' => (int) $r->get_param('revision'), 'body' => $r->get_param('body'), 'attachment_only' => $r->get_param('attachment_only') === true, 'mentions' => self::mentions($r), 'author' => Identity::request($r)], self::key($r));
            $reply = end($raw['comments']);
            return Service::view($raw) + ['reply_id' => $reply['id']];
        });
        $route($id . '/comments/(?P<comment_id>[a-f0-9-]{36})', 'POST', function ($r) {
            $body = ['revision' => (int) $r->get_param('revision'), 'body' => $r->get_param('body'), 'author' => Identity::request($r)];
            if ($r->has_param('title')) $body['title'] = $r->get_param('title');
            if ($r->has_param('proposed_text')) $body['proposed_text'] = $r->get_param('proposed_text');
            if ($r->has_param('mentions')) $body['mentions'] = self::mentions($r);
            return Service::view(Service::request('PATCH', '/issues/' . $r['id'] . '/comments/' . $r['comment_id'], $body, self::key($r)));
        });
        foreach ([$id . '/manage', $id . '/comments/(?P<comment_id>[a-f0-9-]{36})/manage'] as $path) $route($path, 'POST', function ($r) {
            $body = ['revision' => (int) $r->get_param('revision'), 'action' => $r->get_param('action')];
            foreach (['body','title','mentions','proposed_text','path'] as $key) if ($r->has_param($key)) $body[$key] = $key === 'mentions' ? self::mentions($r) : $r->get_param($key);
            $path = '/issues/' . $r['id'] . ($r->get_param('comment_id') ? '/comments/' . $r['comment_id'] : '') . '/manage';
            $result = Service::request('POST', $path, $body, self::key($r), true);
            return !empty($result['deleted']) ? $result : Service::view($result);
        }, fn($r) => self::privateWrite($r));
        $route('/identity/profile', 'POST', [Identity::class, 'completeProfile'], fn($r) => self::write($r, false));
        $route('/identity/verification', 'POST', [Email_Verification::class, 'request'], fn($r) => self::write($r, false));
        $route('/identity/verification', 'GET', function () { $person = is_user_logged_in() ? Identity::request(new \WP_REST_Request('GET')) : Email_Verification::current(); return ['verified' => (bool) $person, 'reviewer' => $person]; }, $read);
        $route('/identity', 'POST', fn($r) => Service::person(Service::request('POST', '/people', Identity::request($r))));
        $route('/authors', 'GET', fn() => Identity::people(), $read);
        $route('/mentions', 'GET', function () {
            $data = Service::request('GET', '/mentions');
            $people = array_column($data['people'], null, 'id');
            $people = array_replace($people, Identity::users());
            return ['people' => array_values(array_map(fn($p) => ['id' => $p['id'], 'name' => $p['name']], $people)), 'review_site' => $data['review_site'], 'delivery' => $data['delivery']];
        }, $read);
        $route('/authors', 'POST', fn($r) => self::personResult(Service::request('POST', '/people', ['name' => $r->get_param('name'), 'email' => $r->get_param('email')])));
        foreach ([$id . '/author', $id . '/comments/(?P<comment_id>[a-f0-9-]{36})/author'] as $path) $route($path, 'POST', function ($r) {
            $person = null;
            foreach (Service::request('GET', '/people') as $p) if ($p['id'] === $r->get_param('author_id')) $person = $p;
            // A WordPress user can be selected before their first comment.
            if (!$person) foreach (get_users(['fields' => ['display_name', 'user_email']]) as $u) if (Identity::id($u->user_email) === $r->get_param('author_id')) $person = ['name' => $u->display_name, 'email' => $u->user_email];
            if (!$person) throw new \InvalidArgumentException('Choose an author from the list.');
            $target = $r->get_url_params()['comment_id'] ?? $r['id'];
            return Service::view(Service::request('PATCH', '/issues/' . $r['id'] . '/authors/' . $target, ['revision' => (int) $r->get_param('revision'), 'author' => $person], self::key($r)));
        });
        $route($id . '/files', 'POST', [self::class, 'upload']);
        $route('/files/(?P<id>[a-f0-9-]{36})(?P<preview>/preview)?', 'GET', function ($r) {
            $file = Service::request('GET', '/media/' . $r['id'] . ($r->get_param('preview') ? '/preview' : ''), null, '', false, null, true);
            $response = new \WP_REST_Response(null); $response->header('Content-Type', $file['mime']); $response->header('Content-Disposition', $file['disposition']);
            $response->header('X-Content-Type-Options', 'nosniff'); $response->header('Content-Security-Policy', "sandbox; default-src 'none'");
            $response->header('X-FeedbackPress-Binary', '1'); $response->set_data($file['body']); return $response;
        }, $read);
        $route('/sync/activity', 'POST', function ($r) {
            $cursor = (string) $r->get_param('since');
            if (!preg_match('/^\d{1,15}$/', $cursor)) $cursor = '0';
            return self::poll('/sync/activity?since=' . $cursor, function () use ($cursor) {
                if ($cursor !== '0') {
                    $changes = Service::request('GET', '/changes?after=' . $cursor);
                    if (!$changes['changes']) return ['network' => Service::connection()['project'], 'cursor' => $cursor, 'state' => 'unchanged'];
                }
                Service::request('POST', '/sites', ['url' => untrailingslashit(home_url())]);
                $data = Service::snapshot();
                return $data + ['network' => Service::connection()['project'], 'new_issues' => array_column($data['issues'], 'id')];
            });
        }, $read);
        $route('/reply-counts', 'GET', fn() => self::poll('/note-counts', fn() => Service::request('GET', '/note-counts', null, '', true)), fn() => self::privateRead());
        $notes = $id . '/notes';
        $route($notes, 'GET', fn($r) => self::poll('/issues/' . $r['id'] . '/notes', fn() => Service::request('GET', '/issues/' . $r['id'] . '/notes', null, '', true)), fn() => self::privateRead());
        $route($notes, 'POST', fn($r) => Service::request('POST', '/issues/' . $r['id'] . '/notes', ['body' => $r->get_param('body'), 'kind' => $r->get_param('kind') ?? 'agent', 'agent' => $r->get_param('agent') ?? 'Agent'], self::key($r), true), fn($r) => self::privateWrite($r));
        $route($notes . '/(?P<note>[a-f0-9-]{36})(?P<convert>/convert)?', ['POST', 'DELETE'], function ($r) {
            $convert = (bool) $r->get_param('convert');
            if ($convert && $r->get_param('publish') !== true) throw new \InvalidArgumentException('Choose Make public to explicitly publish this private note.');
            $method = $convert ? 'POST' : ($r->get_method() === 'DELETE' ? 'DELETE' : 'PATCH');
            $body = ['revision' => (int) $r->get_param('revision')]; if ($convert) $body['publish'] = true; if ($r->has_param('body')) $body['body'] = $r->get_param('body');
            $result = Service::request($method, '/issues/' . $r['id'] . '/notes/' . $r['note'] . ($convert ? '/convert' : ''), $body, self::key($r), true);
            if (isset($result['issue'])) $result['issue'] = Service::view($result['issue']);
            return $result;
        }, fn($r) => self::privateWrite($r));
        Admin::routes($route);
        ReviewAccess::routes($route);
        add_filter('rest_post_dispatch', function ($response, $server, $r) { if (str_starts_with($r->get_route(), '/feedbackpress/')) { $response->header('Cache-Control', 'private, no-store, max-age=0'); $response->header('Vary', 'Cookie, Authorization'); $response->header('X-FeedbackPress-Actor-Id', is_user_logged_in() ? Identity::id(wp_get_current_user()->user_email) : ''); if ($response->get_status() === 429 && ($retry = (int) ($response->get_data()['data']['retry_after'] ?? 0)) > 0) $response->header('Retry-After', (string) $retry); if ($response->get_status() >= 400 && $response->get_status() !== 429 && (str_ends_with($r->get_route(), '/manage') || str_contains($r->get_route(), '/notes'))) Log::add(['operation' => $r->get_method() . (str_ends_with($r->get_route(), '/manage') ? ' manage' : ' notes'), 'status' => $response->get_status(), 'ms' => 0, 'error' => sanitize_key($response->get_data()['code'] ?? 'gateway_error')]); } return $response; }, 10, 3);
        add_filter('rest_pre_serve_request', function ($served, $response, $request) {
            if (str_starts_with($request->get_route(), '/feedbackpress/v1/files/') && ($response->get_headers()['X-FeedbackPress-Binary'] ?? '') === '1') {
                // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Authorized attachment bytes have nosniff and sandbox headers; HTML escaping corrupts downloads/previews.
                echo $response->get_data(); return true;
            } return $served;
        }, 10, 3);
    }
    public static function privateRead() { return is_user_logged_in() ? self::read() : self::error('Log in to WordPress to access private notes.', 403); }
    public static function privateWrite($r) { return self::privateRead() === true ? self::write($r) : self::privateRead(); }
    public static function key($r): string {
        $key = $r->get_header('idempotency-key');
        if (!Service::uuid($key)) throw new \InvalidArgumentException('A unique request ID is required. Reload the page and try again.');
        return $key;
    }
    public static function personResult(array $p): array { $person = Service::person($p); return ['id' => $person['author_id'], 'name' => $person['author']]; }
    public static function listing($r): array {
        $terms = preg_split('/\s+/u', trim((string) $r->get_param('search')), -1, PREG_SPLIT_NO_EMPTY);
        $snapshot = Service::snapshot()['issues'];
        $projectCounts = ['open' => 0, 'closed' => 0, 'contains_private' => false];
        foreach ($snapshot as $issue) {
            $projectCounts[$issue['status'] === 'done' ? 'closed' : 'open']++;
            if (($issue['visibility'] ?? '') === 'private') $projectCounts['contains_private'] = true;
        }
        $issues = array_values(array_filter($snapshot, function ($i) use ($r, $terms) {
            if (($r->get_param('path') && $i['path'] !== $r->get_param('path'))) return false;
            $text = $i['title'] . "\n" . $i['body'] . "\n" . ($i['target']['text_change']['original'] ?? '') . "\n" . ($i['target']['text_change']['proposed'] ?? ''); foreach ($i['activity'] as $e) $text .= "\n" . $e['payload']['body'];
            foreach ($terms as $term) if (!preg_match('/' . preg_quote($term, '/') . '/iu', $text)) return false;
            return true;
        }));
        $counts = array_fill_keys(self::STATUSES, 0);
        foreach ($issues as $issue) $counts[$issue['status']]++;
        if ($r->has_param('status')) $issues = array_values(array_filter($issues, fn($i) => in_array($i['status'], explode(',', (string) $r->get_param('status')), true)));
        $order = in_array($r->get_param('order'), self::ORDERS, true) ? $r->get_param('order') : 'created_asc';
        $group = $r->get_param('group') === 'page' ? 'page' : 'none';
        usort($issues, fn($a, $b) => self::compareIssues($a, $b, $order, $group));
        $page = max(1, min((int) $r->get_param('page'), max(1, (int) ceil(count($issues) / 50))));
        if ($r->get_param('focus')) foreach ($issues as $n => $issue) if ($issue['id'] === $r->get_param('focus')) { $page = (int) floor($n / 50) + 1; break; }
        return ['issues' => array_slice($issues, ($page - 1) * 50, 50), 'total' => count($issues), 'page' => $page, 'order' => $order, 'group' => $group, 'status_counts' => $counts, 'project_counts' => $projectCounts];
    }
    public static function compareIssues(array $a, array $b, string $order, string $group): int {
        if ($group === 'page' && ($page = strnatcasecmp($a['path'], $b['path']))) return $page;
        [$field, $direction] = explode('_', $order);
        $left = $a[$field . '_at'] ?? ''; $right = $b[$field . '_at'] ?? '';
        // Incomplete issues stay last in either completion direction.
        if (!$left || !$right) return (!$left <=> !$right) ?: ($a['number'] <=> $b['number']);
        $sign = $direction === 'desc' ? -1 : 1;
        return strcmp($left, $right) * $sign ?: ($a['number'] <=> $b['number']) * ($field === 'created' ? $sign : 1);
    }
    public static function uploadMime(string $bytes, string $name): string {
        $extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));
        if (str_starts_with($bytes, "\x89PNG\r\n\x1a\n")) return 'image/png';
        if (str_starts_with($bytes, "\xff\xd8\xff")) return 'image/jpeg';
        if (str_starts_with($bytes, 'GIF87a') || str_starts_with($bytes, 'GIF89a')) return 'image/gif';
        if (str_starts_with($bytes, 'RIFF') && substr($bytes, 8, 4) === 'WEBP') return 'image/webp';
        if (str_starts_with($bytes, 'BM')) return 'image/bmp';
        // Headerless DIB MIME detection differs between hosts; the isolated decoder validates the pixels.
        if ($extension === 'dib' && strlen($bytes) >= 12 && in_array(unpack('Vsize', substr($bytes, 0, 4))['size'], [12, 16, 40, 52, 56, 64, 108, 124], true)) return 'image/bmp';
        if (str_starts_with($bytes, "II\x2a\0") || str_starts_with($bytes, "MM\0\x2a")) return 'image/tiff';
        if (str_starts_with($bytes, '%PDF-')) return 'application/pdf';
        if (substr($bytes, 4, 4) === 'ftyp') {
            $brands = str_split(substr($bytes, 8, min(64, max(0, strlen($bytes) - 8))), 4);
            if (array_intersect($brands, ['avif', 'avis'])) return 'image/avif';
            if (array_intersect($brands, ['heic', 'heix', 'hevc', 'hevx'])) return 'image/heic';
            if (array_intersect($brands, ['mif1', 'msf1'])) return 'image/heif';
        }
        // Containers are only classified here; the service validates their contents in isolation.
        $containers = ['xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'ods' => 'application/vnd.oasis.opendocument.spreadsheet', 'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'pptx' => 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];
        if (str_starts_with($bytes, "PK\x03\x04") && isset($containers[$extension])) return $containers[$extension];
        if (str_starts_with($bytes, "\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1") && $extension === 'xls') return 'application/vnd.ms-excel';
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->buffer($bytes);
        $aliases = ['image/x-ms-bmp' => 'image/bmp', 'image/x-bmp' => 'image/bmp', 'image/x-tiff' => 'image/tiff', 'image/heic-sequence' => 'image/heic', 'image/heif-sequence' => 'image/heif', 'application/csv' => 'text/csv', 'text/x-csv' => 'text/csv', 'application/x-csv' => 'text/csv', 'text/tsv' => 'text/tab-separated-values'];
        $mime = $aliases[$mime] ?? $mime;
        if (in_array($mime, ['text/plain', 'text/xml', 'application/xml', 'image/svg+xml', 'text/html'], true) && $extension === 'svg') return 'image/svg+xml';
        if (in_array($mime, ['text/plain', 'text/csv', 'text/tab-separated-values', 'application/vnd.ms-excel'], true) && in_array($extension, ['csv', 'tsv'], true) && !str_contains($bytes, "\0")) return $extension === 'csv' ? 'text/csv' : 'text/tab-separated-values';
        throw new \InvalidArgumentException('Supported attachments: images, PDF, XLSX, CSV, TSV, ODS, XLS, DOCX and PPTX. Macro-enabled and encrypted documents are not supported.');
    }
    public static function upload($r) {
        $file = $r->get_file_params()['file'] ?? null;
        if (!$file || $file['error'] !== UPLOAD_ERR_OK || $file['size'] > self::MAX_FILE || !is_uploaded_file($file['tmp_name'])) throw new \InvalidArgumentException('Upload a supported attachment no larger than 15 MiB.');
        $bytes = file_get_contents($file['tmp_name']);
        if ($bytes === false || !strlen($bytes) || strlen($bytes) > self::MAX_FILE) throw new \InvalidArgumentException('Upload a nonempty attachment no larger than 15 MiB.');
        $mime = self::uploadMime($bytes, $file['name']);
        $reservation = Service::request('POST', '/media', ['issue_id' => $r['id'], 'comment_id' => $r->get_param('comment_id') ?: $r['id'], 'name' => sanitize_file_name($file['name']), 'mime' => $mime, 'size' => strlen($bytes), 'sha256' => hash('sha256', $bytes), 'screenshot' => $r->get_param('screenshot') === '1'], self::key($r));
        return Service::request('PUT', '/media/' . $reservation['id'], $bytes, '', false, null, false, $mime);
    }
}
