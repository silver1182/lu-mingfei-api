const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
let client = null;

async function connect() {
  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
  }
  return client.db('lu-mingfei');
}

module.exports = { connect };