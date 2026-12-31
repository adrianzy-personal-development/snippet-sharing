import Avatar from './Avatar';

export default function ProfileHead({ user, children, bannerAction }) {
  return (
    <div className="card" style={{ padding: 14 }}>
      <div className="ban" style={user.bn ? { backgroundImage: `url(/api/img/banner/${user.id}?v=${user.bn})` } : undefined}>
        {bannerAction}
      </div>
      <div className="phead">
        <Avatar user={user} size={76} />
        <div className="pname" style={{ minWidth: 0 }}>
          <h2 style={{ overflowWrap: 'anywhere' }}>@{user.username}</h2>
          {user.admin ? <span className="chip hi" style={{ marginTop: 8 }}>admin</span> : null}
        </div>
      </div>
      {user.bio ? <p className="mute" style={{ padding: '18px 12px 4px', overflowWrap: 'anywhere' }}>{user.bio}</p> : null}
      {children}
    </div>
  );
}
