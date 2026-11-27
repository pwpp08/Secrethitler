// Design reference sheet: every card and token on one page (open with ?art).
import { BallotCard, CardBack, Envelope, Medallion, MembershipCard, Placard, PolicyCard, RoleCard } from '../art/cards.tsx';
import { BallotBoxIcon, OrderEmblem, PowerIcon, RepublicEmblem, ShadowEmblem } from '../art/emblems.tsx';
import { Poster } from '../art/Poster.tsx';

export function ArtSheet() {
  return (
    <div className="art-sheet">
      <div className="art-row">
        <RoleCard role="republican" />
        <RoleCard role="order" />
        <RoleCard role="shadow" />
      </div>
      <div className="art-row">
        <MembershipCard team="republic" />
        <MembershipCard team="order" />
        <CardBack />
      </div>
      <div className="art-row">
        <PolicyCard policy="R" />
        <PolicyCard policy="O" />
        <BallotCard ja />
        <BallotCard ja={false} />
      </div>
      <div className="art-row icons">
        <RepublicEmblem size={110} />
        <OrderEmblem size={110} />
        <ShadowEmblem size={110} />
      </div>
      <div className="art-row">
        <Placard kind="president" label="President" />
        <Placard kind="chancellor" label="Chancellor" />
      </div>
      <div className="art-row icons">
        {(['investigate', 'peek', 'special_election', 'execute'] as const).map((p) => (
          <PowerIcon key={p} power={p} size={48} />
        ))}
        <BallotBoxIcon size={48} />
        <Medallion name="Anna Kovacs" size={48} />
        <Envelope open={false} />
      </div>
      <div style={{ maxWidth: 360 }}>
        <Poster />
      </div>
    </div>
  );
}
