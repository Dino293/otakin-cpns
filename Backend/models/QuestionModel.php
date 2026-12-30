<?php
class QuestionModel {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    // 1. Ambil semua topik aktif untuk Peta Belajar
    public function getTopics() {
        $sql = "SELECT id, category, title, description, map_order
                FROM topics
                WHERE is_active = 1
                ORDER BY map_order ASC";
        $stmt = $this->conn->query($sql);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // 2. Ambil soal acak untuk 1 ronde (default 5 soal)
    public function getQuestionsByTopic($topicId, $limit = 5) {
        $sql = "SELECT id, topic_id, difficulty, question_text, options_json,
                       correct_option, explanation, source
                FROM questions
                WHERE topic_id = :topic_id AND status = 'aktif'
                ORDER BY RAND()
                LIMIT :limit";
        $stmt = $this->conn->prepare($sql);
        $stmt->bindValue(":topic_id", (int)$topicId, PDO::PARAM_INT);
        $stmt->bindValue(":limit", (int)$limit, PDO::PARAM_INT);
        $stmt->execute();

        $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
        // Ubah teks JSON pilihan A-D jadi array biar gampang dibaca React
        foreach ($rows as &$row) {
            $row["options"] = json_decode($row["options_json"], true);
            unset($row["options_json"]);
        }
        return $rows;
    }

    // 3. Simpan soal baru (manual dari Admin atau hasil AI)
    public function createQuestion($data) {
        $sql = "INSERT INTO questions
                (topic_id, difficulty, question_text, options_json, correct_option, explanation, source, status)
                VALUES
                (:topic_id, :difficulty, :question_text, :options_json, :correct_option, :explanation, :source, :status)";
        $stmt = $this->conn->prepare($sql);
        $stmt->execute([
            ":topic_id"       => (int)$data["topic_id"],
            ":difficulty"     => (int)($data["difficulty"] ?? 1),
            ":question_text"  => $data["question_text"],
            ":options_json"   => json_encode($data["options"], JSON_UNESCAPED_UNICODE),
            ":correct_option" => strtoupper($data["correct_option"]),
            ":explanation"    => $data["explanation"],
            ":source"         => $data["source"] ?? "manual",
            ":status"         => $data["status"] ?? "aktif"
        ]);
        return (int)$this->conn->lastInsertId();
    }
}
