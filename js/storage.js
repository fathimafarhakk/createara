/**
 * Create Ara — Supabase Storage & PostgreSQL Persistence Layer
 * Replaces local IndexedDB with Supabase Storage ('creations' bucket) and
 * PostgreSQL tables ('creations', 'comments', 'reports', 'app_settings').
 * Privileged admin operations remain disabled until server-side auth is added.
 */

window.CREATE_ARA_STORAGE = (() => {
  const LIKES_KEY = 'createara_liked_ids';
  const THEME_KEY = 'createara_theme';
  const WELCOME_KEY = 'createara_welcomed_session';
  const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB limit per photo

  let client = null;
  let lastDbError = null;

  function getClient() {
    if (client) return client;
    const { APP_CONFIG } = window.CREATE_ARA_DATA;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      throw new Error('Supabase SDK is not loaded. Please check your network connection.');
    }
    client = window.supabase.createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true
      }
    });
    return client;
  }

  function generateUuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function isUuid(val) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      String(val || '')
    );
  }

  function parseTimestamp(val) {
    if (!val) return Date.now();
    if (typeof val === 'number') return val;
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? Date.now() : parsed;
  }

  function dataUrlToBlob(dataUrl) {
    const [header, base64] = dataUrl.split(',');
    const mimeMatch = header.match(/data:([^;]+);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { blob: new Blob([bytes], { type: mime }), mime };
  }

  async function uploadDataUrlToBucket(dataUrl, folder) {
    if (!dataUrl || !dataUrl.startsWith('data:')) {
      return dataUrl || '';
    }
    const sb = getClient();
    const { APP_CONFIG } = window.CREATE_ARA_DATA;
    const bucket = APP_CONFIG.storageBucket || 'creations';
    const { blob, mime } = dataUrlToBlob(dataUrl);
    if (blob.size > MAX_UPLOAD_BYTES) {
      throw new Error('Photo exceeds the 2 MB limit. Please upload a smaller image.');
    }
    const ext = mime === 'image/png' ? 'png' : 'jpg';
    const filePath = `${folder}/${Date.now()}-${generateUuid().slice(0, 8)}.${ext}`;

    const { error: uploadError } = await sb.storage.from(bucket).upload(filePath, blob, {
      contentType: mime,
      upsert: false
    });
    if (uploadError) {
      throw new Error(`Photo upload failed: ${uploadError.message}`);
    }

    const { data: urlData } = sb.storage.from(bucket).getPublicUrl(filePath);
    return urlData.publicUrl;
  }

  function mapRowToCreation(row, commentsByCreation = {}) {
    const id = String(row.id);
    const rawImages = Array.isArray(row.image_urls)
      ? row.image_urls
      : Array.isArray(row.images)
      ? row.images
      : [];

    return {
      id,
      isSample: false,
      title: row.title || '',
      creatorName: row.creator_name ?? row.creatorName ?? 'Maker',
      socialHandle: row.social_handle ?? row.socialHandle ?? '',
      creatorAvatar: row.creator_avatar_url ?? row.creator_avatar ?? row.creatorAvatar ?? '',
      category: row.category || 'Other',
      description: row.description || '',
      materials: row.materials || '',
      tags: Array.isArray(row.tags) ? row.tags : [],
      timeTaken: row.time_taken ?? row.timeTaken ?? '',
      howIMadeIt: row.how_i_made_it ?? row.howIMadeIt ?? '',
      images: rawImages,
      likes: Number(row.likes || 0),
      featured: Boolean(row.featured),
      status: row.status || 'approved',
      createdAt: parseTimestamp(row.created_at ?? row.createdAt),
      comments: commentsByCreation[id] || []
    };
  }

  function mapRowToComment(row) {
    return {
      id: String(row.id),
      creationId: String(row.creation_id ?? row.creationId ?? ''),
      author: row.author || 'Visitor',
      text: row.text || '',
      createdAt: parseTimestamp(row.created_at ?? row.createdAt)
    };
  }

  async function init() {
    // Initialize Supabase client early (no table creation or sample DB seeding)
    try {
      getClient();
    } catch (err) {
      lastDbError = err.message;
    }
  }

  function getLastDbError() {
    return lastDbError;
  }

  async function getCreations() {
    const { SAMPLE_CREATIONS } = window.CREATE_ARA_DATA;
    lastDbError = null;

    try {
      const sb = getClient();

      const [creationsRes, commentsRes] = await Promise.all([
        sb
          .from('creations')
          .select('*')
          .eq('status', 'approved')
          .order('created_at', { ascending: false }),
        sb.from('comments').select('*').order('created_at', { ascending: true })
      ]);

      if (creationsRes.error) {
        throw creationsRes.error;
      }

      const commentsByCreation = {};
      if (!commentsRes.error && Array.isArray(commentsRes.data)) {
        for (const row of commentsRes.data) {
          const mapped = mapRowToComment(row);
          if (!commentsByCreation[mapped.creationId]) {
            commentsByCreation[mapped.creationId] = [];
          }
          commentsByCreation[mapped.creationId].push(mapped);
        }
      }

      const dbCreations = (creationsRes.data || []).map((row) =>
        mapRowToCreation(row, commentsByCreation)
      );

      // Keep starter sample cards visible until at least 6 live creations exist
      if (dbCreations.length >= 6) {
        return dbCreations;
      }
      return [...dbCreations, ...SAMPLE_CREATIONS.map((s) => structuredClone(s))];
    } catch (err) {
      lastDbError = err.message || 'Could not reach Supabase database.';
      console.warn('[Create Ara] Supabase read warning:', lastDbError);
      return SAMPLE_CREATIONS.map((s) => structuredClone(s));
    }
  }

  async function getCreationById(id) {
    const list = await getCreations();
    return list.find((c) => c.id === id) || null;
  }

  async function saveCreation(creation) {
    const sb = getClient();

    // 1. Upload photos to Supabase Storage ('creations' bucket)
    const uploadedUrls = [];
    for (const imgSrc of creation.images || []) {
      const url = await uploadDataUrlToBucket(imgSrc, 'posts');
      if (url) uploadedUrls.push(url);
    }

    // 2. Upload optional creator avatar to Storage
    let avatarUrl = '';
    if (creation.creatorAvatar) {
      avatarUrl = await uploadDataUrlToBucket(creation.creatorAvatar, 'avatars');
    }

    // 3. Insert into public.creations (instant publish: status = 'approved')
    const newId = generateUuid();
    const payload = {
      id: newId,
      creator_name: creation.creatorName,
      social_handle: creation.socialHandle || '',
      creator_avatar_url: avatarUrl,
      category: creation.category,
      description: creation.description || '',
      materials: creation.materials || '',
      time_taken: creation.timeTaken || '',
      how_i_made_it: creation.howIMadeIt || '',
      image_urls: uploadedUrls,
      likes: 0,
      featured: false,
      status: 'approved'
    };

    const { data, error } = await sb.from('creations').insert(payload).select().single();
    if (error) {
      throw new Error(`Could not save creation to database: ${error.message}`);
    }

    return mapRowToCreation(data || payload, {});
  }

  async function addComment(creationId, author, text) {
    if (String(creationId).startsWith('sample-')) {
      throw new Error('Comments can only be posted on maker-uploaded creations.');
    }
    const sb = getClient();
    const payload = {
      id: generateUuid(),
      creation_id: creationId,
      author: author.trim(),
      text: text.trim()
    };

    const { data, error } = await sb.from('comments').insert(payload).select().single();
    if (error) {
      throw new Error(`Could not post comment: ${error.message}`);
    }
    return { comment: mapRowToComment(data || payload) };
  }

  // Visitor likes tracked per browser in localStorage + synced to creations.likes
  function getLikedIds() {
    try {
      return new Set(JSON.parse(localStorage.getItem(LIKES_KEY) || '[]'));
    } catch {
      return new Set();
    }
  }

  function hasLiked(creationId) {
    return getLikedIds().has(creationId);
  }

  async function toggleLike(creationId, currentLikes = 0) {
    const liked = getLikedIds();
    const wasLiked = liked.has(creationId);
    const nextLiked = !wasLiked;

    if (String(creationId).startsWith('sample-')) {
      const nextCount = nextLiked
        ? Number(currentLikes || 0) + 1
        : Math.max(0, Number(currentLikes || 0) - 1);
      if (nextLiked) liked.add(creationId);
      else liked.delete(creationId);
      localStorage.setItem(LIKES_KEY, JSON.stringify([...liked]));
      return { likes: nextCount, liked: nextLiked };
    }

    const sb = getClient();
    // Read latest server count so concurrent likes aren't overwritten
    const { data: latestRow, error: readErr } = await sb
      .from('creations')
      .select('likes')
      .eq('id', creationId)
      .single();

    const baseLikes =
      !readErr && latestRow ? Number(latestRow.likes || 0) : Number(currentLikes || 0);
    const nextCount = nextLiked ? baseLikes + 1 : Math.max(0, baseLikes - 1);

    const { data: updatedRow, error: updateErr } = await sb
      .from('creations')
      .update({ likes: nextCount })
      .eq('id', creationId)
      .select('likes')
      .single();

    if (updateErr) {
      throw new Error(
        `Could not save like globally (${updateErr.message}). Make sure Supabase grants UPDATE (likes) on creations to anon.`
      );
    }

    if (nextLiked) liked.add(creationId);
    else liked.delete(creationId);
    localStorage.setItem(LIKES_KEY, JSON.stringify([...liked]));

    return {
      likes: updatedRow ? Number(updatedRow.likes || 0) : nextCount,
      liked: nextLiked
    };
  }

  function subscribeToLiveUpdates(onChange) {
    try {
      const sb = getClient();
      const channel = sb
        .channel('createara-public-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'creations' }, () => {
          if (typeof onChange === 'function') onChange();
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => {
          if (typeof onChange === 'function') onChange();
        })
        .subscribe();
      return () => {
        sb.removeChannel(channel);
      };
    } catch {
      return () => {};
    }
  }

  async function addReport({ creationId, creationTitle, creatorName, reason, details }) {
    const sb = getClient();
    const payload = {
      id: generateUuid(),
      creation_id: isUuid(creationId) ? creationId : null,
      creation_title: creationTitle || 'Creation',
      creator_name: creatorName || 'Maker',
      reason,
      details: (details || '').trim()
    };

    const { error } = await sb.from('reports').insert(payload);
    if (error) {
      throw new Error(`Could not submit report: ${error.message}`);
    }
    return payload;
  }

  // Instant publishing without admin approval
  async function getRequireApproval() {
    return false;
  }

  // ========================================================================
  // Team Admin Operations (Authenticated via Supabase Auth — no client secrets)
  // ========================================================================
  async function getAdminSession() {
    try {
      const sb = getClient();
      const { data, error } = await sb.auth.getSession();
      if (error) return null;
      return data ? data.session : null;
    } catch {
      return null;
    }
  }

  async function requireAdminSession() {
    const session = await getAdminSession();
    if (!session) {
      throw new Error('Please sign in as a Team Admin first.');
    }
    return session;
  }

  async function signInAdmin(password) {
    const sb = getClient();
    const { APP_CONFIG } = window.CREATE_ARA_DATA;
    const email = APP_CONFIG.adminEmail || 'admin@createara.local';
    const { data, error } = await sb.auth.signInWithPassword({
      email,
      password: String(password || '')
    });
    if (error) {
      if (/email not confirmed/i.test(error.message || '')) {
        throw new Error(
          'Admin user exists in Supabase, but its email is not confirmed yet. Confirm admin@createara.local in Supabase Authentication → Users or SQL Editor.'
        );
      }
      throw new Error(error.message || 'Incorrect password or Team Admin user not configured in Supabase Auth.');
    }
    return data;
  }

  async function signOutAdmin() {
    const sb = getClient();
    await sb.auth.signOut();
  }

  async function getAdminCreations() {
    await requireAdminSession();
    const sb = getClient();
    const { data, error } = await sb
      .from('creations')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      throw new Error(`Could not load uploads: ${error.message}`);
    }
    return (data || []).map((row) => mapRowToCreation(row, {}));
  }

  function extractStoragePath(publicUrl, bucket) {
    if (!publicUrl) return null;
    const marker = `/storage/v1/object/public/${bucket}/`;
    const idx = publicUrl.indexOf(marker);
    if (idx === -1) return null;
    return decodeURIComponent(publicUrl.slice(idx + marker.length));
  }

  async function deleteCreation(id) {
    await requireAdminSession();
    if (String(id).startsWith('sample-')) {
      throw new Error('Starter sample cards are built-in placeholders and not stored in the database.');
    }
    const sb = getClient();
    const { APP_CONFIG } = window.CREATE_ARA_DATA;
    const bucket = APP_CONFIG.storageBucket || 'creations';

    // Fetch media URLs first so we can remove them from Storage too
    const { data: existing } = await sb
      .from('creations')
      .select('id, image_urls, creator_avatar_url')
      .eq('id', id)
      .maybeSingle();

    // Clean up child comments/reports first in case foreign keys don't cascade
    await sb.from('comments').delete().eq('creation_id', id);
    await sb.from('reports').delete().eq('creation_id', id);

    const { data: deletedRows, error } = await sb
      .from('creations')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      throw new Error(`Delete blocked by database permissions: ${error.message}`);
    }
    if (!deletedRows || deletedRows.length === 0) {
      throw new Error('Could not delete this upload (check Supabase DELETE RLS policy for authenticated admins).');
    }

    if (existing) {
      const paths = [];
      for (const url of existing.image_urls || []) {
        const p = extractStoragePath(url, bucket);
        if (p) paths.push(p);
      }
      const avatarPath = extractStoragePath(existing.creator_avatar_url, bucket);
      if (avatarPath) paths.push(avatarPath);
      if (paths.length > 0) {
        await sb.storage.from(bucket).remove(paths);
      }
    }
  }

  async function setFeaturedCreation(id) {
    await requireAdminSession();
    if (String(id).startsWith('sample-')) {
      throw new Error('Please upload a real creation to feature it.');
    }
    const sb = getClient();

    // Clear previous featured flag(s)
    const { error: clearErr } = await sb
      .from('creations')
      .update({ featured: false })
      .eq('featured', true);
    if (clearErr) {
      throw new Error(`Could not update featured status: ${clearErr.message}`);
    }

    const { data: updatedRows, error: setErr } = await sb
      .from('creations')
      .update({ featured: true })
      .eq('id', id)
      .select('id');

    if (setErr) {
      throw new Error(`Could not set featured creation: ${setErr.message}`);
    }
    if (!updatedRows || updatedRows.length === 0) {
      throw new Error('Could not feature this upload (check Supabase UPDATE RLS policy for authenticated admins).');
    }
  }

  async function approveCreation(id) {
    await requireAdminSession();
    const sb = getClient();
    const { data, error } = await sb
      .from('creations')
      .update({ status: 'approved' })
      .eq('id', id)
      .select('id');
    if (error) throw new Error(error.message);
    return data;
  }

  async function deleteComment(creationId, commentId) {
    await requireAdminSession();
    const sb = getClient();
    const { error } = await sb.from('comments').delete().eq('id', commentId);
    if (error) throw new Error(error.message);
  }

  async function getReports() {
    const session = await getAdminSession();
    if (!session) return [];
    const sb = getClient();
    const { data, error } = await sb
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      console.warn('[Create Ara] Admin reports read note:', error.message);
      return [];
    }
    return (data || []).map((r) => ({
      id: String(r.id),
      creationId: r.creation_id ? String(r.creation_id) : '',
      creationTitle: r.creation_title || 'Creation',
      creatorName: r.creator_name || 'Maker',
      reason: r.reason || 'Reported',
      details: r.details || '',
      createdAt: parseTimestamp(r.created_at)
    }));
  }

  async function resolveReport(reportId) {
    await requireAdminSession();
    const sb = getClient();
    const { error } = await sb.from('reports').delete().eq('id', reportId);
    if (error) {
      throw new Error(`Could not dismiss report: ${error.message}`);
    }
  }

  async function setRequireApproval() {
    throw new Error('Instant publishing is enabled.');
  }
  async function clearSampleCreations() {
    throw new Error('Sample cards hide automatically once 6 live uploads are published.');
  }
  async function restoreSampleCreations() {
    throw new Error('Sample cards appear automatically when fewer than 6 live uploads exist.');
  }

  // Theme & Welcome session
  function getTheme() {
    return localStorage.getItem(THEME_KEY) || 'light';
  }

  function setTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
  }

  function hasSeenWelcome() {
    return sessionStorage.getItem(WELCOME_KEY) === '1';
  }

  function markWelcomeSeen() {
    sessionStorage.setItem(WELCOME_KEY, '1');
  }

  function isAdminAuthed() {
    return false;
  }

  function setAdminAuthed() {
    return false;
  }

  /**
   * Compress & resize uploaded images cleanly on canvas so phone photos
   * upload fast to Supabase Storage and stay sharp.
   */
  function compressImageFile(file, maxDimension = 1400, quality = 0.84) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Please choose a valid image file.'));
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        reject(new Error('File size must be under 2 MB. Please choose a smaller photo.'));
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDimension || height > maxDimension) {
            if (width >= height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          const dataUrl = canvas.toDataURL(mime, quality);
          resolve(dataUrl);
        };
        img.onerror = () => reject(new Error('Could not read image.'));
        img.src = ev.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });
  }

  return {
    init,
    getLastDbError,
    getCreations,
    getCreationById,
    saveCreation,
    subscribeToLiveUpdates,
    getAdminSession,
    signInAdmin,
    signOutAdmin,
    getAdminCreations,
    deleteCreation,
    setFeaturedCreation,
    approveCreation,
    addComment,
    deleteComment,
    hasLiked,
    toggleLike,
    getReports,
    addReport,
    resolveReport,
    getRequireApproval,
    setRequireApproval,
    clearSampleCreations,
    restoreSampleCreations,
    getTheme,
    setTheme,
    hasSeenWelcome,
    markWelcomeSeen,
    isAdminAuthed,
    setAdminAuthed,
    compressImageFile
  };
})();
