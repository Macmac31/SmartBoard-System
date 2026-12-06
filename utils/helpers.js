// Small shared helpers used by controllers and middleware.
const bad = (m, c = 400) => Object.assign(new Error(m), { status: c });
const wrap = f => (req, res, next) => Promise.resolve(f(req, res, next)).catch(next);
const isMonth = s => /^\d{4}-(0[1-9]|1[0-2])$/.test(s || '');
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(new Date(s + 'T00:00'));
const num = v => (v === '' || v == null) ? NaN : +v;
const money = (v, name = 'Amount') => { const n = num(v); if (!(n >= 0) || n > 1e8) throw bad(name + ' must be a valid number.'); return Math.round(n * 100) / 100; };
const peso = n => '₱' + n.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
const monthLabel = m => new Date(m + '-15').toLocaleString('en', { month: 'long', year: 'numeric' });
module.exports = { bad, wrap, isMonth, isDate, num, money, peso, today, monthLabel };
