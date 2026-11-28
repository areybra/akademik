const express = require('express');
const router = express.Router();
const db = require('../database');
const authenticateToken = require('../middleware/auth');
const { scanDueNotifications } = require('../lib/notify');

const mapNotification = (row) => ({
  id: row.id,
  type: row.type,
  title: row.title,
  message: row.message,
  link: row.link,
  readAt: row.read_at,
  createdAt: row.created_at
});

// GET /api/notifications?limit=30&unread=1
router.get('/', authenticateToken, (req, res) => {
  try {
    scanDueNotifications();
  } catch (error) {
    console.error('Gagal memindai notifikasi:', error.message);
  }

  const limit = Math.min(Math.max(Number(req.query.limit) || 30, 1), 100);
  const unreadOnly = req.query.unread === '1' || req.query.unread === 'true';
  const params = [req.user.id];
  let sql = 'SELECT * FROM notifications WHERE user_id = ?';
  if (unreadOnly) sql += ' AND read_at IS NULL';
  sql += ' ORDER BY created_at DESC LIMIT ?';
  params.push(limit);

  const items = db.prepare(sql).all(...params).map(mapNotification);
  const unreadCount = db.prepare(
    'SELECT COUNT(*) AS c FROM notifications WHERE user_id = ? AND read_at IS NULL'
  ).get(req.user.id).c;

  res.json({ items, unreadCount });
});

// POST /api/notifications/:id/read
router.post('/:id/read', authenticateToken, (req, res) => {
  const now = new Date().toISOString();
  const result = db.prepare(
    'UPDATE notifications SET read_at = ? WHERE id = ? AND user_id = ? AND read_at IS NULL'
  ).run(now, req.params.id, req.user.id);
  res.json({ message: 'Notifikasi ditandai dibaca', updated: result.changes });
});

// POST /api/notifications/read-all
router.post('/read-all', authenticateToken, (req, res) => {
  const now = new Date().toISOString();
  const result = db.prepare(
    'UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL'
  ).run(now, req.user.id);
  res.json({ message: 'Semua notifikasi ditandai dibaca', updated: result.changes });
});

// DELETE /api/notifications/:id
router.delete('/:id', authenticateToken, (req, res) => {
  const result = db.prepare(
    'DELETE FROM notifications WHERE id = ? AND user_id = ?'
  ).run(req.params.id, req.user.id);
  res.json({ message: 'Notifikasi dihapus', removed: result.changes });
});

module.exports = router;
