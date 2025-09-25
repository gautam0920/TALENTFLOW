
export default function WelcomePage() {
	return (
	<div style={{ minHeight: '100vh', background: '#36454F', padding: 0, paddingTop: 56 }}>
			<div style={{ width: '100%', padding: '0 8px', margin: '0 auto', display: 'grid', gap: 32 }}>
				<div style={{ textAlign: 'center' }}>
					<div
						style={{
							fontSize: 36,
							fontWeight: 700,
							marginBottom: 8,
							fontFamily: 'Matura MT Script Capitals, cursive, Pacifico, Poppins, Segoe UI, Arial, sans-serif',
							letterSpacing: 1.2,
							color: '#1e293b',
							textShadow: '0 2px 12px #22c55e44, 0 1px 0 #fff',
							lineHeight: 1.15
						}}
					>
						Command your hiring journey with ease and confidence.
					</div>
					<div
						style={{
							fontSize: 18,
							fontFamily: 'Matura MT Script Capitals, cursive, Pacifico, Poppins, Segoe UI, Arial, sans-serif',
							fontWeight: 500,
							letterSpacing: 0.5,
							color: '#4df94aff',
							textShadow: '0 1px 8px #c380ec22',
							lineHeight: 1.3
						}}
					>
						Make hiring effortless with a pipeline that flows smarter and smoother.
					</div>
				</div>
				<div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 24, maxWidth: 420, margin: '0 auto' }}>
					<Card
						title="Control Your Jobs"
						desc="Create, organize, and reorder roles with ease."
						ctaLabel="Go to Jobs"
						ctaHref="#/jobs"
					/>
					<Card
						title="Manage Candidates"
						desc="Search, filter, and move between stages on a Kanban board."
						ctaLabel="Go to Candidates"
						ctaHref="#/candidates"
					/>
					<Card
						title="Build Assessments"
						desc="Create assessments and collect responses per job."
						ctaLabel="Open Builder"
						ctaHref="#/assessments/:jobId"
					/>
				</div>
			</div>
		</div>
	);
}


function Card({ title, desc, ctaLabel, ctaHref }: { title: string; desc: string; ctaLabel: string; ctaHref: string }) {
	return (
		<div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 16, padding: 20, display: 'grid', gap: 8, boxShadow: '0 4px 16px #0001' }}>
			<div style={{ fontWeight: 700, fontSize: 20, color: '#18181b' }}>{title}</div>
			<div style={{ color: '#334155', minHeight: 40, fontSize: 16 }}>{desc}</div>
			<div>
				<a
					href={ctaHref}
					style={{
						display: 'inline-block',
						background: '#22c55e',
						color: '#fff',
						padding: '10px 18px',
						borderRadius: 9999,
						textDecoration: 'none',
						fontWeight: 600,
						fontSize: 16,
						transition: 'background 0.18s',
					}}
					onMouseOver={e => (e.currentTarget.style.background = '#16a34a')}
					onMouseOut={e => (e.currentTarget.style.background = '#22c55e')}
				>
					{ctaLabel}
				</a>
			</div>
		</div>
	);
}


