import { PILLARS, TILES } from '../content';
import { useInView } from '../hooks';
import { Odometer, SplitReveal, TypeHeading } from '../components/Motion';
import { Icon, Logo } from '../components/icons';

const GLOW_SPOT = {
  big: { size: 580, right: -180, bottom: -220 },
  wide: { size: 400, left: -120, bottom: -200 },
  small: { size: 280, right: -90, top: -100 },
};

function Tile({ tile, index, active, onOpen }) {
  const size = tile.size || 'small';
  const { size: glowSize, ...spot } = GLOW_SPOT[size];
  const Tag = tile.href ? 'a' : 'button';
  const props = tile.href ? { href: tile.href } : { type: 'button', onClick: () => onOpen(tile.sheet) };

  return (
    <Tag className={`card tile ${size === 'small' ? '' : size}`} aria-label={tile.label} data-reveal="" style={{ '--d': `${index * 0.07}s` }} {...props}>
      <div aria-hidden="true" className="follow" style={spot}>
        <div className="glow-orb" style={{ width: glowSize, height: glowSize, background: `radial-gradient(circle, ${tile.glow} 0%, transparent 70%)`, filter: `blur(${size === 'small' ? 10 : 18}px)` }} />
      </div>

      <div className="tile-top">
        {tile.org && (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
            <Logo logo={tile.org.logo} alt={tile.org.alt} className={`logo${size === 'big' ? ' lg' : tile.org.sub ? ' sm' : ''}`} />
            {tile.org.sub && <span style={{ fontSize: size === 'big' ? 15 : 13, color: 'var(--text-3)' }}>{tile.org.sub}</span>}
          </span>
        )}
        {tile.chip && (
          <span className="org-chip">
            <span className="ico" style={{ color: tile.chip.color, background: `color-mix(in srgb, ${tile.chip.color} 13%, transparent)`, border: `1px solid color-mix(in srgb, ${tile.chip.color} 40%, transparent)` }}><Icon name={tile.chip.icon} size={14} width={2} /></span>
            {tile.chip.label}
          </span>
        )}
        {tile.pill && <span className="tag" style={tile.pill.color ? { color: tile.pill.color, borderColor: `color-mix(in srgb, ${tile.pill.color} 40%, transparent)` } : undefined}>{tile.pill.text}</span>}
        {size === 'big' && <span className="plus" aria-hidden="true"><Icon name="plus" size={15} width={2.5} /></span>}
      </div>

      <div style={{ position: 'relative' }}>
        <div className="tile-value"><Odometer value={tile.value} gradient={tile.grad} active={active} delay={index * 0.1} /></div>
        {tile.headline && <p className="tile-headline">{tile.headline}</p>}
        <p className="tile-caption">{tile.caption}</p>
        {tile.badge && <span className="award-badge"><Icon name="medal" size={14} width={2} />{tile.badge}</span>}
      </div>
    </Tag>
  );
}

export function Proof({ onOpen }) {
  const [ref, inView] = useInView({ threshold: 0.25 });
  return (
    <section id="proof" className="wrap section overlap depth">
      <p className="eyebrow" data-reveal="">The proof</p>
      <TypeHeading className="h2" data-reveal="" style={{ marginBottom: 16, '--d': '0.08s' }} parts={[{ text: 'Results, not adjectives.' }]} />
      <SplitReveal className="lede" style={{ fontSize: 19, color: 'var(--text-3)' }} delay={0.15}>Tap any number for the story behind it.</SplitReveal>
      <div ref={ref} className="bento">
        {TILES.map((t, i) => <Tile key={t.id} tile={t} index={i} active={inView} onOpen={onOpen} />)}
      </div>
    </section>
  );
}

export function HowIWork() {
  return (
    <section id="why" className="wrap section depth">
      <p className="eyebrow" data-reveal="">How I work</p>
      <TypeHeading className="h2" data-reveal="" style={{ maxWidth: 980, '--d': '0.08s' }} parts={[{ text: 'Healthcare taught me ' }, { text: 'the hard version first.', className: 'muted' }]} />
      <SplitReveal className="lede" delay={0.15}>Patient data, compliance audits, clinicians who can't afford a wrong answer. Building there set my bar for everything else.</SplitReveal>
      <div className="pillars">
        {PILLARS.map((p, i) => (
          <div key={p.title} className="card pillar" data-reveal="" style={{ '--d': `${0.1 + i * 0.1}s` }}>
            <Icon name={p.icon} size={34} color={p.color} />
            <h3>{p.title}</h3>
            <p>{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
