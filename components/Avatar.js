export default function Avatar({ user, size = 72 }) {
  const u = user || {};
  return (
    <span className="av" style={{ '--sz': size + 'px' }}>
      {u.av ? <img src={`/api/img/avatar/${u.id}?v=${u.av}`} alt="" /> : (u.username || '?').slice(0, 1).toUpperCase()}
    </span>
  );
}
