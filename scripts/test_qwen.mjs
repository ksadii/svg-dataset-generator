import fetch from 'node-fetch';

async function test() {
    const response = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            model: "qwen3.5:4b",
            messages: [{ role: "user", content: "Say hello!" }],
            stream: false
        })
    });
    
    if (!response.ok) {
        console.error("HTTP error:", response.status, await response.text());
        return;
    }
    const data = await response.json();
    console.log("QWEN SAYS:", data.message.content);
}

test();
