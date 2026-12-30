<?php
class SyncModel {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    // 1. Terima paket jawaban dari browser (bisa 1 atau banyak sekaligus)
    public function syncAttempts($userId, $attempts) {
        $savedCount = 0;
        $totalNewXp = 0;
        $weekKey = date('o-\WW'); // Contoh: '2026-W53'

        $sqlLog = "INSERT IGNORE INTO attempt_logs
                   (client_event_id, user_id, question_id, topic_id, selected_option, is_correct, duration_seconds, earned_xp, answered_at)
                   VALUES
                   (:event_id, :user_id, :question_id, :topic_id, :selected_option, :is_correct, :duration, :xp, :answered_at)";
        $stmtLog = $this->conn->prepare($sqlLog);

        foreach ($attempts as $item) {
            $isCorrect = !empty($item["is_correct"]) ? 1 : 0;
            $duration  = (int)($item["duration_seconds"] ?? 0);

            // Hitung XP anti-curang: kalau asal klik (< 2 detik), bonus tidak dikasih
            $earnedXp = 0;
            if ($isCorrect) {
                $earnedXp = ($duration >= 2) ? 10 : 2;
            }

            $stmtLog->execute([
                ":event_id"        => $item["client_event_id"],
                ":user_id"         => (int)$userId,
                ":question_id"     => !empty($item["question_id"]) ? (int)$item["question_id"] : null,
                ":topic_id"        => (int)$item["topic_id"],
                ":selected_option" => strtoupper($item["selected_option"] ?? "A"),
                ":is_correct"      => $isCorrect,
                ":duration"        => $duration,
                ":xp"              => $earnedXp,
                ":answered_at"     => $item["answered_at"] ?? date("Y-m-d H:i:s")
            ]);

            // rowCount() == 1 artinya data baru (bukan kiriman dobel)
            if ($stmtLog->rowCount() > 0) {
                $savedCount++;
                $totalNewXp += $earnedXp;
            }
        }

        // Update total XP, streak harian, dan ranking mingguan
        if ($savedCount > 0) {
            $this->updateUserStats($userId, $totalNewXp, $weekKey);
        }

        return [
            "saved_count"  => $savedCount,
            "earned_xp"    => $totalNewXp,
            "user"         => $this->getUserSummary($userId)
        ];
    }

    private function updateUserStats($userId, $addXp, $weekKey) {
        $today = date("Y-m-d");
        $yesterday = date("Y-m-d", strtotime("-1 day"));

        $stmt = $this->conn->prepare("SELECT streak_days, last_study_date FROM users WHERE id = :id");
        $stmt->execute([":id" => (int)$userId]);
        $u = $stmt->fetch(PDO::FETCH_ASSOC);

        $streak = (int)($u["streak_days"] ?? 0);
        if ($u["last_study_date"] === $yesterday) {
            $streak += 1;
        } elseif ($u["last_study_date"] !== $today) {
            $streak = 1;
        }

        $upd = $this->conn->prepare(
            "UPDATE users
             SET total_xp = total_xp + :xp, streak_days = :streak, last_study_date = :today
             WHERE id = :id"
        );
        $upd->execute([
            ":xp"     => $addXp,
            ":streak" => $streak,
            ":today"  => $today,
            ":id"     => (int)$userId
        ]);

        // Update ranking mingguan (tambah jika sudah ada, buat baru jika belum)
        $lb = $this->conn->prepare(
            "INSERT INTO leaderboard_weekly (user_id, week_key, weekly_xp)
             VALUES (:user_id, :week_key, :xp)
             ON DUPLICATE KEY UPDATE weekly_xp = weekly_xp + :xp2"
        );
        $lb->execute([
            ":user_id"  => (int)$userId,
            ":week_key" => $weekKey,
            ":xp"       => $addXp,
            ":xp2"      => $addXp
        ]);
    }

    private function getUserSummary($userId) {
        $stmt = $this->conn->prepare("SELECT id, full_name, total_xp, streak_days, hearts FROM users WHERE id = :id");
        $stmt->execute([":id" => (int)$userId]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // 2. Ambil 10 Besar Papan Peringkat Minggu Ini
    public function getLeaderboard($limit = 10) {
        $weekKey = date('o-\WW');
        $sql = "SELECT u.full_name, l.weekly_xp, u.streak_days
                FROM leaderboard_weekly l
                JOIN users u ON u.id = l.user_id
                WHERE l.week_key = :week_key
                ORDER BY l.weekly_xp DESC
                LIMIT :limit";
        $stmt = $this->conn->prepare($sql);
        $stmt->bindValue(":week_key", $weekKey);
        $stmt->bindValue(":limit", (int)$limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
