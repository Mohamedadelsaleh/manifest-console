import { MongoClient } from 'mongodb';
const uri = process.env.U;
const c = new MongoClient(uri, { serverSelectionTimeoutMS: 12000 });
try {
  await c.connect();
  const admin = c.db().admin();
  const dbs = await admin.listDatabases();
  console.log('OK dbs:', dbs.databases.map(d => d.name).join(','));
  const st = await admin.command({ connectionStatus: 1 });
  console.log('user:', JSON.stringify(st.authInfo.authenticatedUsers));
  console.log('roles:', JSON.stringify(st.authInfo.authenticatedUserRoles));
} catch (e) { console.log('FAIL', e.message); } finally { await c.close().catch(()=>{}); }
