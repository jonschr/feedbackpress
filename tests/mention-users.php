<?php
// Isolated gateway checks: no WordPress boot, database or mail.
define('ABSPATH', __DIR__);
class WP_REST_Request {
    public function __construct(private $mentions) {}
    public function get_param($key) { return $this->mentions; }
}
function get_users($args) { return [(object) ['display_name' => 'New Site User', 'user_email' => 'new@example.test']]; }
require __DIR__ . '/../includes/identity.php';
require __DIR__ . '/../includes/api.php';
$id = FeedbackPress\Identity::id('new@example.test');
$m = ['id' => $id, 'start' => 0, 'end' => 14, 'email' => 'forged@example.test', 'name' => 'Forged'];
$check = function ($ok) { if (!$ok) throw new RuntimeException('Mention user check failed'); };
$result = FeedbackPress\API::mentions(new WP_REST_Request([$m]));
$check($result[0] === ['id' => $id, 'start' => 0, 'end' => 14, 'name' => 'New Site User', 'email' => 'new@example.test']);
$m['id'] = str_repeat('a', 64);
$check(!isset(FeedbackPress\API::mentions(new WP_REST_Request([$m]))[0]['email']));
foreach (['bad', array_fill(0, 21, $m), [null]] as $bad) {
    try { FeedbackPress\API::mentions(new WP_REST_Request($bad)); throw new RuntimeException('Invalid mentions accepted'); }
    catch (InvalidArgumentException $expected) {}
}
echo "PASS Site user resolution, browser metadata stripping and mention validation.\n";
