// Hapus akun permanen. Wajib token sesi + password. Berjalan dengan service_role.
const { admin, hit } = require('./_otp');

// tabel/kolom belum dibuat = dilewati; error lain menghentikan proses
const MISSING = /42P01|PGRST205|42703|PGRST204/;
async function run(q) {
  const { data, error } = await q;
  if (error && !MISSING.test(error.code || '')) throw new Error(error.message);
  return data || [];
}

async function files(bucket, prefix, out, depth) {
  const { data } = await bucket.list(prefix, { limit: 1000 });
  for (const f of data || []) {
    const p = prefix + '/' + f.name;
    if (f.id) out.push(p); else if (depth < 4) await files(bucket, p, out, depth + 1);
  }
  return out;
}
async function wipe(db, name, prefix) {
  const b = db.storage.from(name);
  for (let i = 0; i < 20; i++) {
    const list = await files(b, prefix, [], 0);
    if (!list.length) return;
    const { error } = await b.remove(list.slice(0, 1000));
    if (error) throw new Error(error.message);
  }
}

// grup/saluran milik pengguna: serahkan ke anggota lain, hapus hanya bila kosong
async function handOver(db, table, members, key, id, posts) {
  for (const g of await run(db.from(table).select('id').eq('owner', id))) {
    const next = await run(db.from(members).select('user_id').eq(key, g.id).neq('user_id', id).limit(1));
    if (next.length) {
      await run(db.from(table).update({ owner: next[0].user_id }).eq('id', g.id));
    } else {
      await run(db.from(posts).delete().eq(key, g.id));
      await run(db.from(members).delete().eq(key, g.id));
      await run(db.from(table).delete().eq('id', g.id));
    }
  }
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });
  if (!(await require('./_rl')(req, res, 'del', 10, 600))) return; // batas per IP
  const b = req.body || {};
  const token = String(b.token || ''), password = String(b.password || '');
  if (!token || !password || password.length > 72) return res.status(400).json({ ok: false, error: 'Isi password' });

  try {
    const db = admin();
    const { data: u } = await db.auth.getUser(token);
    const user = u && u.user;
    if (!user) return res.status(401).json({ ok: false, error: 'Sesi habis, masuk ulang' });
    if (!(await hit(db, 'del:' + user.id, 'fails', 5))) return res.status(429).json({ ok: false, error: 'Terlalu banyak percobaan' });
    const chk = await admin().auth.signInWithPassword({ email: user.email, password });
    if (chk.error) return res.status(401).json({ ok: false, error: 'Password salah' });

    const id = user.id;
    const groups = await run(db.from('group_members').select('group_id').eq('user_id', id));
    await wipe(db, 'media', id);
    await wipe(db, 'stories', id);
    await wipe(db, 'avatars', id);
    // feed: hapus foto di bucket posts (folder <user id>/ + path yang tercatat di tabel posts)
    await wipe(db, 'posts', id);
    const mine = await run(db.from('posts').select('id,media_path').eq('owner', id));
    const paths = mine.map(p => p.media_path).filter(Boolean);
    // suka & komentar orang lain di postingan ini ikut dihapus (jaga-jaga bila FK tidak cascade)
    for (let i = 0; i < mine.length; i += 100) {
      const ids = mine.slice(i, i + 100).map(p => p.id);
      await run(db.from('post_likes').delete().in('post_id', ids));
      await run(db.from('post_comments').delete().in('post_id', ids));
    }
    for (let i = 0; i < paths.length; i += 100) {
      const { error } = await db.storage.from('posts').remove(paths.slice(i, i + 100));
      if (error) throw new Error(error.message);
    }
    for (const g of groups) await wipe(db, 'media', `g/${g.group_id}/${id}`);

    await handOver(db, 'groups', 'group_members', 'group_id', id, 'group_messages');
    await handOver(db, 'spaces', 'space_members', 'space_id', id, 'space_posts');

    const rows = {
      messages: ['sender', 'recipient'], signals: ['sender', 'recipient'], group_messages: ['sender'],
      group_members: ['user_id'], space_posts: ['sender'], space_members: ['user_id'],
      story_views: ['viewer'], story_watch: ['watcher', 'owner'], stories: ['owner'],
      friends: ['requester', 'addressee'], blocks: ['blocker', 'blocked'], reports: ['reporter'],
      post_likes: ['user_id'], post_comments: ['user_id'], posts: ['owner'],
      e2e_keys: ['user_id'], e2e_backup: ['user_id'], user_phones: ['user_id'],
      push_tokens: ['user_id'], verify_requests: ['user_id'], status: ['id'], profiles: ['id'],
    };
    for (const [t, cols] of Object.entries(rows))
      for (const c of cols) await run(db.from(t).delete().eq(c, id));

    const { error } = await db.auth.admin.deleteUser(id);
    if (error) throw new Error(error.message);
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Hapus akun gagal:', e.message);
    res.status(500).json({ ok: false, error: 'Gagal menghapus akun, coba lagi' });
  }
};
