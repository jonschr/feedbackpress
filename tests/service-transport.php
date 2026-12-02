<?php
// Run with wp eval-file. All service requests are intercepted; the prior log is restored.
use FeedbackPress\Log;
use FeedbackPress\Service;
$original = get_option(Log::KEY);
$http = fn() => new WP_Error('http_request_failed', 'cURL error 28: timed out at https://example.test/private?token=sentinel');
add_filter('pre_http_request', $http);
try {
    try {
        Service::http('GET', 'https://example.test/v1/capabilities', '');
        throw new RuntimeException('Transport failure was accepted.');
    } catch (RuntimeException $error) {
        if ($error->getCode() !== 503) throw $error;
    }
    $rows = Log::entries(); $row = end($rows);
    if (($row['transport'] ?? '') !== 'curl_28' || $row['error'] !== 'connection_failed' || str_contains(wp_json_encode($row), 'sentinel')) throw new RuntimeException('Safe transport diagnostics failed.');
    echo "PASS timeout classification, unchanged 503 response and no raw error URL/credentials logged.\n";
} finally {
    remove_filter('pre_http_request', $http);
    if ($original === false) delete_option(Log::KEY); else update_option(Log::KEY, $original, false);
}
