export class TrajectoryStore<T> {

    private readonly trajectories =
        new Map<string, T[]>();

    private readonly maxPoints: number;

    private readonly isDuplicate: (
        previous: T,
        current: T
    ) => boolean;

    constructor(
        maxPoints: number,
        isDuplicate: (previous: T, current: T) => boolean
    ) {
        this.maxPoints = maxPoints;
        this.isDuplicate = isDuplicate;
    }

    record(id: string, point: T): void {

        const points = this.trajectories.get(id) ?? [];

        const lastPoint = points[points.length - 1];

        if (
            lastPoint !== undefined &&
            this.isDuplicate(lastPoint, point)
        ) {
            return;
        }

        points.push(point);

        if (points.length > this.maxPoints) {
            points.shift();
        }

        this.trajectories.set(id, points);
    }

    get(id: string): T[] {
        return [...(this.trajectories.get(id) ?? [])];
    }
}