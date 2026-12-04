import { redis } from "../config/redis";
import { RECORD_TRAJECTORY_SCRIPT } from "../scripts/recordTrajectory";

export class TrajectoryStore<T> {

    private readonly keyPrefix: string;
    private readonly maxPoints: number;
    private readonly ttlSeconds: number;

    constructor(
        keyPrefix: string,
        maxPoints: number,
        ttlSeconds: number
    ) {
        this.keyPrefix = keyPrefix;
        this.maxPoints = maxPoints;
        this.ttlSeconds = ttlSeconds;
    }
    private getKey(id: string): string {

        return `${this.keyPrefix}:${id}`;

    }
    async record(id: string, point: T): Promise<void> {

        const key = this.getKey(id);

        await redis.eval(RECORD_TRAJECTORY_SCRIPT, {
            keys: [key],

            arguments: [
                JSON.stringify(point),
                String(this.maxPoints),
                String(this.ttlSeconds)
            ]
        });
    }

    async get(id: string): Promise<T[]> {

        const key = this.getKey(id);

        const values = await redis.lRange(key, 0, -1);

        return values.map(
            (value) => JSON.parse(value) as T
        );

    }

}