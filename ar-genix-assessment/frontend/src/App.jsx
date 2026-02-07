import { useState } from 'react'
import VirtualList from './components/VirtualList'
import useStream from './hooks/useStream'
import './App.css'

function App() {
    const { data, loading, error } = useStream('http://localhost:3000/api/stream');

    return (
        <div className="App">
            <div className="container" style={{ border: 'none', background: 'transparent', boxShadow: 'none' }}>
                <h1 className="header-title">⚡ AR Genix Monitor</h1>
                <p className="status-text">
                    High-Frequency Data Stream • Live: {loading ? 'Wait...' : data.length.toLocaleString()}
                </p>

                {error && <div className="error-box">
                    Error: {error}. Please ensure backend is running on port 3000.
                </div>}

                <div className="virtual-list-container">
                    <VirtualList items={data} itemHeight={48} containerHeight={500} />
                </div>

                <div className="footer-text">
                    Displaying {data.length.toLocaleString()} records in real-time.
                </div>
            </div>
        </div>
    )
}

export default App
