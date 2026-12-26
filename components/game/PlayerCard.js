// About-page player card: a clean studio photo and the basics.
export default function PlayerCard({ portrait }) {
  const rows = [
    ["CLASS", "Builder"],
    ["BASE", "Winnipeg, MB"],
    ["LANGUAGES", "EN · UA · RU"],
    ["SIDE QUESTS", "FPV drones · Muay Thai"],
    ["STATUS", "Open to good ideas"],
  ];
  return (
    <figure className="player-card">
      <div className="pc-head"><span>PLAYER PROFILE</span><span>LVL ∞</span></div>
      <div className="pc-photo">
        {portrait && <img src={portrait} alt="Bogdan, studio portrait in orange-tinted glasses and a navy work jacket" />}
      </div>
      <dl className="pc-stats">
        {rows.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
      </dl>
    </figure>
  );
}
