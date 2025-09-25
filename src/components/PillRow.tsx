export function PillRow({
	index,
	title,
	subtitle,
	right,
}: {
	index: number;
	title: string;
	subtitle?: string;
	right?: React.ReactNode;
}) {
	const shades = [
		["#d9f99d", "#a3e635", "#84cc16"], // green
		["#bbf7d0", "#86efac", "#22c55e"], // teal/green
		["#bfdbfe", "#93c5fd", "#3b82f6"], // blue
		["#c7d2fe", "#a5b4fc", "#6366f1"], // indigo
	];
	const palette = shades[index % shades.length];
	return (
		<div style={{
			display: "flex",
			alignItems: "center",
			gap: 12,
			background: palette[0],
			borderRadius: 9999,
			padding: "10px 14px",
			border: `1px solid ${palette[1]}`,
		}}>
			<div style={{
				minWidth: 28,
				height: 28,
				borderRadius: 9999,
				display: "grid",
				placeItems: "center",
				background: palette[2],
				color: "#fff",
				fontWeight: 700,
			}}>{index + 1}</div>
			<div style={{ flex: 1 }}>
				<div style={{ fontWeight: 600, color: '#000' }}>{title}</div>
				{subtitle ? <div style={{ fontSize: 12, color: "#334155" }}>{subtitle}</div> : null}
			</div>
			{right}
		</div>
	);
}


