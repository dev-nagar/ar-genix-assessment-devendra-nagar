import { useState, useRef, useEffect, useCallback } from 'react';

const useStream = (url) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const incomingBuffer = useRef([]); // Buffer to hold high-frequency data before rendering
    const lastUpdateTime = useRef(Date.now());
    const animationFrameId = useRef(null);

    // Optimized append: just push to buffer, don't trigger re-render yet
    // This function is called frequently as new data arrives from the stream.
    // By only updating a ref, we avoid unnecessary re-renders for each incoming data chunk.
    const appendData = useCallback((newData) => {
        incomingBuffer.current.push(...newData);
    }, []);

    // Flush buffer logic: Sync state updates with the browser's paint cycle (60fps)
    // This prevents the React render cycle from being overwhelmed by high-frequency stream events.
    // requestAnimationFrame ensures that UI updates are batched and performed efficiently,
    // leading to smoother animations and a more responsive user interface.
    const flushBuffer = useCallback(() => {
        const now = Date.now();
        // Limit updates to ~60fps (16ms) to keep UI smooth
        if (now - lastUpdateTime.current > 16 && incomingBuffer.current.length > 0) {
            setData(prev => {
                // Process buffered items and add to state
                const newItems = incomingBuffer.current.map(item => ({
                    ...item,
                    name: item.source || `Item ${item.id}`,
                    value: Number(item.value), // Ensure numeric type for sorting/display
                    key: item.id || Math.random()
                }));
                return [...prev, ...newItems];
            });
            // Clear buffer after processing
            incomingBuffer.current = [];
            lastUpdateTime.current = now;
        }

        // Schedule next check
        animationFrameId.current = requestAnimationFrame(flushBuffer);
    }, []);

    useEffect(() => {
        // Start the UI update loop
        animationFrameId.current = requestAnimationFrame(flushBuffer);

        const fetchData = async () => {
            try {
                const response = await fetch(url);
                if (!response.ok) throw new Error(`Stream connection failed: ${response.status}`);

                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let buffer = '';

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });
                    const lines = buffer.split('\n');
                    buffer = lines.pop(); // Keep partial line for next chunk

                    const newItems = lines
                        .map(line => line.trim())
                        .filter(line => line.startsWith('data: '))
                        .map(line => {
                            try {
                                return JSON.parse(line.substring(6)); // Parse JSON after "data: " prefix
                            } catch (e) {
                                return null;
                            }
                        })
                        .filter(Boolean);

                    if (newItems.length > 0) {
                        appendData(newItems);
                    }
                }
                setLoading(false);

            } catch (err) {
                console.error("Stream connection error:", err);
                setError(err.message);
                setLoading(false);
            }
        }

        fetchData();

        return () => {
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, [url, appendData, flushBuffer]);

    return { data, loading, error };
};

export default useStream;
