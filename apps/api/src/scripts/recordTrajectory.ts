export const RECORD_TRAJECTORY_SCRIPT = `
    local key = KEYS[1]

    local currentValue = ARGV[1]
    local maxPoints = tonumber(ARGV[2])
    local ttlSeconds = tonumber(ARGV[3])

    local current = cjson.decode(currentValue)

    local lastValue = redis.call("LINDEX", key, -1)

    if lastValue then

        local previous = cjson.decode(lastValue)

        if current.timestamp < previous.timestamp then
            return -1
        end

        if previous.latitude == current.latitude
            and previous.longitude == current.longitude
            and previous.altitude == current.altitude
            and previous.speed == current.speed then

            redis.call("EXPIRE", key, ttlSeconds)

            return 0
        end
    end

    redis.call("RPUSH", key, currentValue)

    redis.call("LTRIM", key, -maxPoints, -1)

    redis.call("EXPIRE", key, ttlSeconds)

    return 1
`;