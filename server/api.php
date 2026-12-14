<?php
require_once __DIR__ . '/cors.php';
require_once __DIR__ . '/connection.php';

function respond($data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function validId($id): string
{
    if (!is_string($id) || !preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iD', $id)) {
        throw new InvalidArgumentException('Identificador UUID inválido.');
    }
    return $id;
}

function requiredText(array $data, string $field): string
{
    $value = $data[$field] ?? null;
    if (!is_string($value) || trim($value) === '' || strlen(trim($value)) > 150) {
        throw new InvalidArgumentException('Campo inválido: ' . $field);
    }
    return trim($value);
}

function money(array $data, string $field, bool $allowZero = false): string
{
    $value = $data[$field] ?? null;
    if (!is_numeric($value) || !is_finite((float) $value)) {
        throw new InvalidArgumentException('Monto inválido: ' . $field);
    }
    $amount = round((float) $value, 2);
    if ($amount < 0 || (!$allowZero && $amount <= 0) || $amount > 999999999999.99) {
        throw new InvalidArgumentException('Monto fuera de rango: ' . $field);
    }
    return number_format($amount, 2, '.', '');
}

function dateField(array $data, string $field, bool $optional = false): ?string
{
    $value = $data[$field] ?? null;
    if ($optional && ($value === null || $value === '')) return null;
    if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $value)) {
        throw new InvalidArgumentException('Fecha inválida: ' . $field);
    }
    [$year, $month, $day] = array_map('intval', explode('-', $value));
    if ($year < 1000 || !checkdate($month, $day, $year)) {
        throw new InvalidArgumentException('Fecha inválida: ' . $field);
    }
    return $value;
}

function typeField(array $data, string $field, array $allowed): string
{
    $value = $data[$field] ?? null;
    if (!in_array($value, $allowed, true)) {
        throw new InvalidArgumentException('Tipo inválido: ' . $field);
    }
    return $value;
}

function createdAt(array $data): string
{
    $value = $data['created_at'] ?? null;
    if ($value !== null && !is_string($value)) {
        throw new InvalidArgumentException('Fecha de creación inválida.');
    }
    try {
        $date = new DateTimeImmutable($value ?? 'now', new DateTimeZone('UTC'));
        return $date->setTimezone(new DateTimeZone('UTC'))->format('Y-m-d H:i:s.v');
    } catch (Exception $e) {
        throw new InvalidArgumentException('Fecha de creación inválida.');
    }
}

function recordData(string $resource, array $data): array
{
    $description = $data['description'] ?? null;
    if ($description !== null && (!is_string($description) || strlen($description) > 60000)) {
        throw new InvalidArgumentException('Descripción inválida.');
    }
    $record = ['id' => validId($data['id'] ?? null), 'description' => $description,
               'created_at' => createdAt($data)];
    if ($resource === 'expenses') {
        return $record + [
            'expense_type' => typeField($data, 'expense_type', ['fixed', 'variable', 'debt']),
            'amount' => money($data, 'amount'),
            'category' => requiredText($data, 'category'),
            'expense_date' => dateField($data, 'expense_date')
        ];
    }
    if ($resource === 'incomes') {
        return $record + [
            'income_type' => typeField($data, 'income_type', ['fijo', 'variable', 'eventual']),
            'amount' => money($data, 'amount'),
            'source' => requiredText($data, 'source'),
            'income_date' => dateField($data, 'income_date')
        ];
    }
    return $record + [
        'title' => requiredText($data, 'title'),
        'target_amount' => money($data, 'target_amount'),
        'current_amount' => money($data, 'current_amount', true),
        'deadline' => dateField($data, 'deadline', true)
    ];
}

function formatRecord(array $record): array
{
    // Recuperar el mismo formato ISO utilizado por el servicio de LocalStorage.
    $date = new DateTimeImmutable($record['created_at'], new DateTimeZone('UTC'));
    $record['created_at'] = $date->format('Y-m-d\TH:i:s.v\Z');
    foreach (['amount', 'target_amount', 'current_amount'] as $field) {
        if (isset($record[$field])) $record[$field] = (float) $record[$field];
    }
    return $record;
}

$tables = ['expenses' => 'expenses', 'incomes' => 'incomes', 'goals' => 'saving_goals'];
$resource = $_GET['resource'] ?? '';
if (!is_string($resource) || !isset($tables[$resource])) {
    respond(['error' => 'Recurso inválido. Usá expenses, incomes o goals.'], 400);
}
$table = $tables[$resource]; // Nombre obtenido de una lista cerrada, nunca directamente del usuario.
$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['GET', 'POST', 'PUT', 'DELETE'], true)) {
    header('Allow: GET, POST, PUT, DELETE, OPTIONS');
    respond(['error' => 'Método no permitido.'], 405);
}

try {
    if ($method === 'POST' || $method === 'PUT') {
        $data = json_decode(file_get_contents('php://input'), true);
        if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
            throw new InvalidArgumentException('JSON inválido.');
        }
        $record = recordData($resource, $data);
    } elseif ($method === 'DELETE' || isset($_GET['id'])) {
        $id = validId($_GET['id'] ?? null);
    }

    $pdo = connectDatabase();

    if ($method === 'GET') {
        if (isset($id)) {
            $stmt = $pdo->prepare("SELECT * FROM $table WHERE id = ?");
            $stmt->execute([$id]);
            $row = $stmt->fetch();
            if (!$row) respond(['error' => 'Registro no encontrado.'], 404);
            respond(formatRecord($row));
        }
        $rows = $pdo->query("SELECT * FROM $table ORDER BY created_at DESC, id")->fetchAll();
        respond(array_map('formatRecord', $rows));
    }

    if ($method === 'DELETE') {
        $stmt = $pdo->prepare("DELETE FROM $table WHERE id = ?");
        $stmt->execute([$id]);
        // Borrar un registro ya eliminado también es exitoso: permite reintentar la sincronización.
        respond(['success' => true]);
    }

    $columns = array_keys($record);
    $placeholders = implode(', ', array_fill(0, count($columns), '?'));
    $sql = "INSERT INTO $table (" . implode(', ', $columns) . ") VALUES ($placeholders)";
    if ($method === 'PUT') {
        // PUT guarda el registro completo. Si no existe, lo crea con el mismo UUID.
        // Así podemos reintentar una operación offline sin duplicar registros.
        $updates = [];
        foreach ($columns as $column) {
            if ($column !== 'id' && $column !== 'created_at') {
                $updates[] = "$column = VALUES($column)";
            }
        }
        $sql .= ' ON DUPLICATE KEY UPDATE ' . implode(', ', $updates);
    }
    $stmt = $pdo->prepare($sql);
    $stmt->execute(array_values($record));
    $stmt = $pdo->prepare("SELECT * FROM $table WHERE id = ?");
    $stmt->execute([$record['id']]);
    respond(formatRecord($stmt->fetch()), $method === 'POST' ? 201 : 200);
} catch (InvalidArgumentException $e) {
    respond(['error' => $e->getMessage()], 400);
} catch (PDOException $e) {
    if ($method === 'POST' && ($e->errorInfo[1] ?? null) === 1062) {
        respond(['error' => 'El registro ya existe.'], 409);
    }
    error_log($e->getMessage());
    respond(['error' => 'No se pudo realizar la operación en la base de datos.'], 500);
} catch (Throwable $e) {
    error_log($e->getMessage());
    respond(['error' => 'Error interno del servidor.'], 500);
}
