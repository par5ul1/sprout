import { Bookmark, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from '@/components/ui/popover';
import { parseFilters, serializeFilters } from '@/hooks/use-search-filters';
import type { SearchFilters } from '@/types/github';

const storageKey = 'sprout-saved-filters';
type Preset = { name: string; query: string };

function readPresets(): Preset[] {
	try {
		const stored = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
		if (!Array.isArray(stored)) return [];
		return stored.filter(
			(entry) =>
				typeof entry?.name === 'string' &&
				entry.name.trim() &&
				typeof entry.query === 'string',
		);
	} catch {
		return [];
	}
}

export function SavedFilters({
	filters,
	onApply,
}: {
	filters: SearchFilters;
	onApply: (filters: SearchFilters) => void;
}) {
	const [open, setOpen] = useState(false);
	const [presets, setPresets] = useState(readPresets);
	const [name, setName] = useState('');
	const [error, setError] = useState('');

	function persist(next: Preset[]) {
		try {
			localStorage.setItem(storageKey, JSON.stringify(next));
			setPresets(next);
			setError('');
			setName('');
		} catch {
			setError(
				'Cannot save changes in this browser. Check your storage settings.',
			);
		}
	}

	return (
		<Popover
			open={open}
			onOpenChange={(value) => {
				setOpen(value);
				setName('');
				setError('');
				if (value) setPresets(readPresets());
			}}
		>
			<PopoverTrigger asChild>
				<Button variant="outline" size="sm" className="h-8 gap-2 text-sm">
					<Bookmark />
					Saved filters
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="end"
				className="w-80 max-w-[calc(100vw-2rem)] space-y-3"
				aria-label="Saved filters"
			>
				<form
					className="space-y-2"
					onSubmit={(event) => {
						event.preventDefault();
						const label = name.trim();
						if (!label) return;
						if (
							presets.some(
								(preset) => preset.name.toLowerCase() === label.toLowerCase(),
							)
						) {
							setError('Choose a different name for these filters.');
							return;
						}
						persist([
							...presets,
							{ name: label, query: serializeFilters({ ...filters, page: 1 }) },
						]);
					}}
				>
					<label htmlFor="filter-name" className="font-medium text-sm">
						Save current filters
					</label>
					<div className="flex gap-2">
						<Input
							id="filter-name"
							maxLength={60}
							placeholder="Filter name"
							value={name}
							onChange={(event) => {
								setName(event.target.value);
								setError('');
							}}
						/>
						<Button type="submit" disabled={!name.trim()}>
							Save
						</Button>
					</div>
					{error && (
						<p role="alert" className="text-destructive text-sm">
							{error}
						</p>
					)}
				</form>
				{presets.length ? (
					<ul className="max-h-60 space-y-1 overflow-y-auto">
						{presets.map((preset) => (
							<li key={preset.name} className="flex items-center gap-1">
								<Button
									variant="ghost"
									className="h-auto min-w-0 flex-1 justify-start whitespace-normal break-all text-left"
									onClick={() => {
										onApply(parseFilters(preset.query));
										setOpen(false);
									}}
								>
									{preset.name}
								</Button>
								<Button
									variant="ghost"
									size="icon"
									aria-label={`Delete ${preset.name}`}
									onClick={() =>
										persist(presets.filter((item) => item !== preset))
									}
								>
									<Trash2 />
								</Button>
							</li>
						))}
					</ul>
				) : (
					<p className="text-muted-foreground text-sm">
						No filters saved in this browser yet.
					</p>
				)}
			</PopoverContent>
		</Popover>
	);
}
