import { useCallback, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';

export type Cell = { col: number; row: number };
export type Positions = Record<string, Cell>;

/** Movement in px before a press is treated as a drag rather than a click. */
const DRAG_THRESHOLD = 4;

const trackSizes = (value: string) =>
    value
        .split(' ')
        .map((part) => Number.parseFloat(part))
        .filter((n) => Number.isFinite(n));

/**
 * Which grid cell a point falls in.
 *
 * Reads the *used* track sizes off the computed style rather than assuming a
 * uniform cell, because tracks are `minmax(cell, 1fr)` and absorb slack space
 * unevenly. Picks the track whose centre is nearest, so a point landing in a
 * gap still resolves to a cell.
 */
const cellFromPoint = (grid: HTMLElement, clientX: number, clientY: number): Cell => {
    const style = getComputedStyle(grid);
    const box = grid.getBoundingClientRect();
    const colGap = Number.parseFloat(style.columnGap) || 0;
    const rowGap = Number.parseFloat(style.rowGap) || 0;

    const nearest = (tracks: number[], gap: number, offset: number) => {
        let best = 1;
        let bestDistance = Number.POSITIVE_INFINITY;
        let start = 0;

        tracks.forEach((size, index) => {
            const distance = Math.abs(offset - (start + size / 2));
            if (distance < bestDistance) {
                bestDistance = distance;
                best = index + 1;
            }
            start += size + gap;
        });

        return best;
    };

    return {
        col: nearest(trackSizes(style.gridTemplateColumns), colGap, clientX - box.left),
        row: nearest(trackSizes(style.gridTemplateRows), rowGap, clientY - box.top),
    };
};

export type DragState = {
    id: string;
    dx: number;
    dy: number;
    target: Cell | null;
    /** False until the pointer clears DRAG_THRESHOLD. */
    active: boolean;
};

type Options = {
    /**
     * Resolves every visible icon to an absolute cell. A function rather than a
     * value because edge-anchored icons only become concrete once the grid's
     * track count is known, and that is read from layout on demand.
     */
    getPositions: () => Positions;
    gridRef: RefObject<HTMLElement | null>;
    /** Dropping another icon onto this one deletes the dragged icon. */
    trashId?: string;
    onMove: (id: string, cell: Cell) => void;
    onDelete: (id: string) => void;
};

/**
 * Pointer-driven drag/drop of icons between grid cells.
 *
 * Uses pointer events with capture rather than HTML5 drag-and-drop: capture
 * keeps delivering moves when the pointer outruns the element, and the same
 * code path covers mouse, pen and touch.
 *
 * Placement is controlled by the caller — this hook only reports where a drop
 * landed. Live drag state is mirrored into a ref so the drop can be resolved
 * outside a state updater, which React invokes twice under StrictMode.
 */
export const useIconDrag = ({ getPositions, gridRef, trashId, onMove, onDelete }: Options) => {
    const [drag, setDrag] = useState<DragState | null>(null);
    const dragRef = useRef<DragState | null>(null);
    const origin = useRef<{ x: number; y: number } | null>(null);

    const commitDrag = useCallback((next: DragState | null) => {
        dragRef.current = next;
        setDrag(next);
    }, []);

    const occupiedBy = useCallback(
        (cell: Cell, movingId: string) =>
            Object.entries(getPositions()).find(
                ([id, at]) => id !== movingId && at.col === cell.col && at.row === cell.row,
            )?.[0] ?? null,
        [getPositions],
    );

    const onPointerDown = useCallback(
        (event: ReactPointerEvent<HTMLElement>, id: string) => {
            if (event.button !== 0) return;
            try {
                // Spec'd to throw NotFoundError if the pointer is no longer active.
                event.currentTarget.setPointerCapture(event.pointerId);
            } catch {
                // Capture is an optimisation; the drag still works without it.
            }
            origin.current = { x: event.clientX, y: event.clientY };
            commitDrag({ id, dx: 0, dy: 0, target: null, active: false });
        },
        [commitDrag],
    );

    const onPointerMove = useCallback(
        (event: ReactPointerEvent<HTMLElement>) => {
            const current = dragRef.current;
            if (!current || !origin.current) return;

            const dx = event.clientX - origin.current.x;
            const dy = event.clientY - origin.current.y;
            const active = Math.hypot(dx, dy) > DRAG_THRESHOLD;
            const target =
                active && gridRef.current
                    ? cellFromPoint(gridRef.current, event.clientX, event.clientY)
                    : null;

            commitDrag({ ...current, dx, dy, target, active });
        },
        [commitDrag, gridRef],
    );

    const endDrag = useCallback(() => {
        const current = dragRef.current;
        origin.current = null;
        commitDrag(null);

        if (!current?.active || !current.target) return;

        const occupant = occupiedBy(current.target, current.id);

        if (occupant && occupant === trashId && current.id !== trashId) {
            onDelete(current.id);
            return;
        }

        if (!occupant) onMove(current.id, current.target);
    }, [commitDrag, occupiedBy, onDelete, onMove, trashId]);

    return { drag, occupiedBy, onPointerDown, onPointerMove, endDrag };
};
