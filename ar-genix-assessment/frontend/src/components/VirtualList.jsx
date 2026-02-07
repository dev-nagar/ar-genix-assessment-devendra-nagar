import { useState, useRef, useMemo, memo } from 'react';

// Optimized Row Component
const ItemRow = memo(({ item, style, height }) => (
    <div
        className="virtual-list-item"
        style={{
            ...style,
            height: height,
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            boxSizing: 'border-box',
        }}
    >
        <div style={{ marginRight: '16px', opacity: 0.5, minWidth: '40px' }}>
            #{item.id}
        </div>
        <div style={{ flex: 1, fontWeight: 500 }}>
            {item.name}
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
            <span
                className="status-dot"
                style={{
                    backgroundColor: item.value > 80 ? '#f85149' : (item.value > 50 ? '#e3b341' : '#2ea043') // Red for high, Yellow for mid, Green for low
                }}
            />
            <span style={{
                fontVariantNumeric: 'tabular-nums',
                color: item.value > 80 ? '#ff7b72' : '#c9d1d9'
            }}>
                {item.value?.toFixed(2)}
            </span>
        </div>
    </div>
), (prevProps, nextProps) => prevProps.item.id === nextProps.item.id && prevProps.item.value === nextProps.item.value);

const VirtualList = ({ items, itemHeight, containerHeight }) => {
    const [scrollTop, setScrollTop] = useState(0);
    const containerRef = useRef(null);

    // Total height of the scrollable area
    const totalHeight = items.length * itemHeight;

    // Calculate visible range based on scroll position
    const startIndex = Math.floor(scrollTop / itemHeight);
    const visibleCount = Math.ceil(containerHeight / itemHeight);

    // Add a buffer to prevent flickering during fast scrolling
    const buffer = 5;
    const startNode = Math.max(0, startIndex - buffer);
    const endNode = Math.min(items.length, startIndex + visibleCount + buffer);

    // Only re-calculate visible items when scroll position or data changes
    const visibleItems = useMemo(() => {
        return items.slice(startNode, endNode).map((item, index) => ({
            item,
            top: (startNode + index) * itemHeight,
        }));
    }, [items, startNode, endNode, itemHeight]);

    const handleScroll = (e) => {
        // Optimize: Use requestAnimationFrame here if scrolling is janky, 
        // but for <10k items direct state update is usually responsive enough.
        setScrollTop(e.target.scrollTop);
    };

    return (
        <div
            ref={containerRef}
            onScroll={handleScroll}
            className="virtual-list-scroll-container"
            style={{
                height: containerHeight,
                overflowY: 'auto',
                position: 'relative',
            }}
        >
            <div style={{ height: totalHeight, position: 'relative' }}>
                {visibleItems.map(({ item, top }) => (
                    <ItemRow
                        key={item.id} // Ensure stable key from data
                        item={item}
                        height={itemHeight}
                        style={{
                            position: 'absolute',
                            top: top,
                            left: 0,
                            right: 0,
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

export default VirtualList;
