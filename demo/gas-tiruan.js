/* Tiruan kecil perkhidmatan Apps Script supaya Kod.gs yang sebenar boleh dijalankan dalam ujian dan demo. */
(function (g) {
  const db = {}, files = {}, cache = {}, props = {FOLDER_GAMBAR:'f'}, mail = [], wa = [];
  let n = 0;
  const sel = v => typeof v === 'string' && v[0] === "'" ? v.slice(1) : v;
  const sheet = rows => ({
    getLastRow:() => rows.length,
    deleteRows:(r, n) => { rows.splice(r - 1, n); },
    appendRow:r => { rows.push(r.map(sel)); },
    getRange:(r, c, h, w) => ({
      getValues:() => rows.slice(r - 1, r - 1 + h).map(x => Array.from({length:w}, (_, i) => x[c - 1 + i] === undefined ? '' : x[c - 1 + i])),
      getDisplayValues() { return this.getValues().map(x => x.map(String)); },
      setValues:v => v.forEach((x, i) => x.forEach((y, j) => { (rows[r - 1 + i] = rows[r - 1 + i] || [])[c - 1 + j] = sel(y); }))
    })
  });
  const uuid = () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
  g.SpreadsheetApp = {openById:id => ({getSheetByName:t => db[id] && db[id][t] ? sheet(db[id][t]) : null}), flush() {}};
  g.LockService = {getScriptLock:() => ({waitLock() {}, releaseLock() {}}), getUserLock:() => ({tryLock:() => true, releaseLock() {}})};
  g.CacheService = {getScriptCache:() => ({get:k => cache[k] && cache[k][1] > Date.now() ? cache[k][0] : null, put:(k, v, s) => { cache[k] = [v, Date.now() + s * 1000]; }, remove:k => { delete cache[k]; }})};
  g.PropertiesService = {getScriptProperties:() => ({getProperty:k => props[k] || null, setProperty:(k, v) => { props[k] = v; }, getKeys:() => Object.keys(props), deleteProperty:k => { delete props[k]; }})};
  g.MailApp = {sendEmail:m => { mail.push(m); }};
  g.UrlFetchApp = {fetch:(url, o) => { if (TIRUAN.rosak) throw Error('rangkaian'); wa.push({url, ...o}); return {getContentText:() => JSON.stringify({status:true})}; }};
  g.Utilities = {
    getUuid:uuid, DigestAlgorithm:{SHA_256:1}, computeDigest:(_, v) => v, base64EncodeWebSafe:v => v,
    formatDate:d => new Date(d.getTime() + 288e5).toISOString().slice(0, 10),
    newBlob:(b, m) => ({getBytes:() => b, getContentType:() => m}), base64Decode:b => b, base64Encode:b => b
  };
  g.DriveApp = {getFolderById:() => ({createFile:b => { const id = 'g' + ++n; files[id] = b; return {getId:() => id}; }}), getFileById:id => ({getBlob:() => files[id], getParents:() => { let k = files[id].luar ? 'lain' : 'f'; return {hasNext:() => !!k, next:() => { const i = k; k = ''; return {getId:() => i}; }}; }})};
  g.ContentService = {MimeType:{JSON:1}, createTextOutput:s => ({setMimeType:() => s})};
  g.TIRUAN = {db, files, cache, mail, props, wa};
})(typeof globalThis !== 'undefined' ? globalThis : window);
