import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'
import { ApiError, ensure, buildRequest } from './repair.js'

// Local HTTP only. This module is never imported by the cloud function.
export function localApi(path) {
  ensure(!process.env.SUPABASE_URL && !process.env.SUPABASE_SERVICE_ROLE_KEY,
    'Локальный режим несовместим с облачной конфигурацией')
  const localAdmin = !process.env.ADMIN_KEY
  if (localAdmin) process.env.ADMIN_KEY = 'demo'
  const db = new DatabaseSync(path)
  db.exec("PRAGMA busy_timeout = 3000; PRAGMA journal_mode = WAL;")
  db.exec([
    'CREATE TABLE IF NOT EXISTS entries(id TEXT PRIMARY KEY, brand TEXT NOT NULL, owner TEXT,',
    'slot TEXT NOT NULL, status INTEGER DEFAULT 0 NOT NULL, blocked INTEGER DEFAULT 0 NOT NULL,',
    'details TEXT, photo TEXT, created TEXT NOT NULL);',
    'CREATE UNIQUE INDEX IF NOT EXISTS open_slot ON entries(brand,slot) WHERE status<>6;',
    'CREATE TABLE IF NOT EXISTS prices(brand TEXT, service TEXT, price INTEGER, PRIMARY KEY(brand,service));'
  ].join(' '))
  const list = (sql,...values) => db.prepare(sql).all(...values)
  const one = (sql,...values) => db.prepare(sql).get(...values)
  const run = (sql,...values) => db.prepare(sql).run(...values)
  function request(p) {
    const {action,brand,admin,owner,id,slot,status} = p
    const now = new Date().toISOString()
    const today = new Date(Date.now()+5*3600000).toISOString().slice(0,10)
    const access = [brand, Number(admin), owner || '']
    if (action === 'state') {
      const prices = Object.fromEntries(list('SELECT service,price FROM prices WHERE brand=?',brand)
        .map(r => [r.service,r.price]))
      const busy = [], blocked = []
      for (const r of list('SELECT slot,blocked FROM entries WHERE brand=? AND slot>=? AND status<>6',brand,today)) {
        ;(r.blocked ? blocked : busy).push(r.slot)
      }
      const rows = list('SELECT id,slot,status,details,created,length(photo) AS size FROM entries WHERE brand=? AND (? OR owner=?) AND blocked=0 ORDER BY created DESC,rowid DESC LIMIT 100', ...access)
      let total = 0
      const orders = rows.map(({id,slot,status,details,created,size}) => {
        total += size || 0
        const photo = size && total <= 2800000 ? one('SELECT photo FROM entries WHERE id=?',id).photo : ''
        return { ...JSON.parse(details), id,slot,status,created,photo,hasPhoto:!!size }
      })
      return { sqlite:true,localAdmin,orders,busy,blocked,prices }
    }
    if (action === 'price') {
      run('INSERT INTO prices VALUES (?,?,?) ON CONFLICT(brand,service) DO UPDATE SET price=excluded.price',brand,p.service,p.price)
    } else if (action === 'create') {
      const limit = new Date(Date.now()-900000).toISOString()
      const { n } = one("SELECT count(*) AS n FROM entries WHERE created>? AND (owner=? OR json_extract(details,'$.phone')=?)",limit,owner,p.details.phone)
      ensure(n<8,'Слишком много заявок. Повторите через 15 минут',429)
      const override = one('SELECT price FROM prices WHERE brand=? AND service=?',brand,p.details.service)
      if (override) p.details.price = override.price
      run('INSERT INTO entries(id,brand,owner,slot,details,photo,created) VALUES(?,?,?,?,?,?,?)',
        id,brand,owner,slot,JSON.stringify(p.details),p.photo,now)
    } else if (action === 'block') {
      if (p.blocked) run('INSERT INTO entries(id,brand,slot,blocked,created) VALUES(?,?,?,1,?)',randomUUID(),brand,slot,now)
      else run('DELETE FROM entries WHERE brand=? AND slot=? AND blocked=1',brand,slot)
    } else {
      const row = one('SELECT status,photo FROM entries WHERE brand=? AND (? OR owner=?) AND blocked=0 AND id=?',...access,id)
      ensure(row,'Заявка не найдена',404)
      if (action === 'photo') return {photo:row.photo || ''}
      if (status !== row.status) {
        const valid = status===6 ? row.status<2 : admin && row.status<5 && status===row.status+1
        ensure(valid,'Статус заказа изменился. Обновите список',409)
        run('UPDATE entries SET status=? WHERE id=?',status,id)
      }
    }
    return {ok:true}
  }
  function execute(body) {
    const p = buildRequest(body)
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = request(p)
      db.exec('COMMIT')
      return result
    } catch (e) {
      db.exec('ROLLBACK')
      if (e.errcode === 2067 || e.errcode === 1555 || e.message.includes('UNIQUE constraint failed')) {
        throw new ApiError(409,'Это время уже занято. Обновите расписание')
      }
      throw e
    }
  }
  const handler = (req,res) => {
    res.setHeader('Cache-Control','private, no-store')
    try {
      ensure(req.method==='POST','Требуется POST',405)
      ensure(!req.query?.action && req.body && typeof req.body==='object','Требуется JSON')
      res.status(200).json(execute(req.body))
    } catch (e) {
      if (e instanceof ApiError) res.status(e.code).json({error:e.message})
      else res.status(500).json({error:'Ошибка локальной базы'})
    }
  }
  handler.close = () => db.close()
  return handler
}
