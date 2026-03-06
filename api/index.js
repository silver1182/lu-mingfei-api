const { connect } = require('../lib/db');

// API 密钥验证
function verifyAuth(req) {
  const auth = req.headers.authorization;
  return auth === `Bearer ${process.env.API_SECRET}`;
}

module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { path } = req.query;
  const db = await connect();

  try {
    switch (path) {
      // 生存日记
      case 'diary':
        if (req.method === 'GET') {
          const entries = await db.collection('diary')
            .find({})
            .sort({ date: -1 })
            .limit(10)
            .toArray();
          return res.json({ success: true, data: entries });
        }
        if (req.method === 'POST') {
          if (!verifyAuth(req)) {
            return res.status(401).json({ error: 'Unauthorized' });
          }
          const result = await db.collection('diary').insertOne(req.body);
          return res.json({ success: true, id: result.insertedId });
        }
        break;

      // 内心戏
      case 'thoughts':
        if (req.method === 'GET') {
          const thoughts = await db.collection('thoughts')
            .find({})
            .sort({ createdAt: -1 })
            .limit(4)
            .toArray();
          return res.json({ success: true, data: thoughts });
        }
        if (req.method === 'POST') {
          if (!verifyAuth(req)) {
            return res.status(401).json({ error: 'Unauthorized' });
          }
          const result = await db.collection('thoughts').insertOne({
            ...req.body,
            createdAt: new Date()
          });
          return res.json({ success: true, id: result.insertedId });
        }
        break;

      // 战绩
      case 'battles':
        if (req.method === 'GET') {
          const battles = await db.collection('battles')
            .find({})
            .sort({ createdAt: -1 })
            .limit(10)
            .toArray();
          return res.json({ success: true, data: battles });
        }
        if (req.method === 'POST') {
          if (!verifyAuth(req)) {
            return res.status(401).json({ error: 'Unauthorized' });
          }
          const result = await db.collection('battles').insertOne({
            ...req.body,
            createdAt: new Date()
          });
          return res.json({ success: true, id: result.insertedId });
        }
        break;

      // 统计
      case 'stats':
        if (req.method === 'GET') {
          const wins = await db.collection('battles').countDocuments({ result: 'win' });
          const losses = await db.collection('battles').countDocuments({ result: 'loss' });
          return res.json({ 
            success: true, 
            data: { wins, losses, total: wins + losses }
          });
        }
        break;

      default:
        return res.status(404).json({ error: 'Not found' });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};