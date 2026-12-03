<?php
namespace FeedbackPress;
defined('ABSPATH') || exit;
final class Identity {
    public static function native(): ?array {
        if (!is_user_logged_in()) return null;
        $u = wp_get_current_user(); $email = strtolower(trim($u->user_email)); $name = trim($u->display_name);
        return $name && strlen($name) <= 120 && is_email($email) && strlen($email) <= 254 ? ['name' => $name, 'email' => $email] : null;
    }
    public static function needsProfile(): bool { return is_user_logged_in() && !self::native(); }
    public static function completeProfile(\WP_REST_Request $r): array {
        if (!is_user_logged_in() || !current_user_can('edit_user', get_current_user_id())) throw new \RuntimeException('Log in to update your WordPress profile.', 403);
        if (!self::needsProfile()) throw new \RuntimeException('Your WordPress profile is already complete. Reload this page.', 409);
        $person = self::claim($r);
        $result = wp_update_user(['ID' => get_current_user_id(), 'display_name' => $person['name'], 'user_email' => $person['email']]);
        // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- REST serializes this message as JSON; the prompt renders it with textContent.
        if (is_wp_error($result)) throw new \InvalidArgumentException($result->get_error_message());
        return ['saved' => true];
    }
    public static function id(string $email): string { return hash('sha256', strtolower(trim($email))); }
    public static function users(): array {
        $people = [];
        foreach (get_users(['fields' => ['display_name', 'user_email']]) as $u) if ($u->user_email) $people[self::id($u->user_email)] = ['id' => self::id($u->user_email), 'name' => $u->display_name, 'email_identified' => true];
        return $people;
    }
    public static function request(\WP_REST_Request $r): array {
        if (is_user_logged_in()) {
            if ($person = self::native()) return $person;
            throw new \RuntimeException('Enter your name and a valid email address to complete your WordPress profile.', 403);
        }
        $verified = Email_Verification::current();
        if (!$verified) throw new \RuntimeException('Log in or verify your email before leaving feedback.', 403);
        return ['name' => $verified['name'], 'email' => $verified['email']];
    }
    public static function claim(\WP_REST_Request $r): array {
        $name = sanitize_text_field((string) $r->get_param('author')); $email = strtolower(trim((string) $r->get_param('author_email')));
        if (!$name || strlen($name) > 120 || !is_email($email) || strlen($email) > 254) throw new \InvalidArgumentException('Enter your name and a valid email address.');
        return ['name' => $name, 'email' => $email];
    }
    public static function people(): array {
        $people = [];
        foreach (Service::request('GET', '/people') as $p) $people[$p['id']] = ['id' => $p['id'], 'name' => $p['name'], 'email_identified' => true];
        $people = array_values(array_replace($people, self::users()));
        usort($people, fn($a, $b) => strcasecmp($a['name'], $b['name'])); return $people;
    }
}
