const pool = require('../db')

let clients = []

function sendData(data) {
    clients.forEach(res => {
        res.write(`data: ${JSON.stringify(data)}\n\n`)
    })
}

setInterval(async () => {
    const value = Math.floor(Math.random() * 1000)

    try {
        const result = await pool.query(
            'INSERT INTO sensor_data(value, source) VALUES($1,$2) RETURNING *',
            [value, 'sensor-A']
        )

        sendData(result.rows[0])
    } catch (err) {
        console.error('Error inserting sensor data:', err)
    }
}, 100)

module.exports = async (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')

    try {
        // Fetch last 50 records to populate the UI initially
        const history = await pool.query('SELECT * FROM sensor_data ORDER BY id DESC LIMIT 50');
        const historyData = history.rows.reverse(); // Send oldest first

        historyData.forEach(row => {
            res.write(`data: ${JSON.stringify(row)}\n\n`);
        });
    } catch (err) {
        console.error('Error sending history:', err);
    }

    clients.push(res)

    req.on('close', () => {
        clients = clients.filter(c => c !== res)
    })
}
