import http from "node:http"
import fs from "node:fs"

interface Note {
    id: number,
    title: string,
    done: boolean,
}

const notes: Note[] = [
    { id: 0, title: "task 1", done: false }
]

let lastId = 0;

const server = http.createServer((req, res) => {
    const url = req.url
    const method = req.method

    // Step #1 : handle Front End requests
    if (method === "GET" && url === "/") {
        res.setHeader("Content-Type", "text/html")
        const html = fs.readFileSync("./public/index.html", "utf-8")
        return res.end(html)
    }

    if (method === "GET" && url === "/styles.css") {
        res.setHeader("Content-Type", "text/css")
        const css = fs.readFileSync("./public/styles.css", "utf-8")
        return res.end(css)
    }

    if (method === "GET" && url === "/app.js") {
        res.setHeader("Content-Type", "application/javascript")
        const js = fs.readFileSync("./public/app.js", "utf-8")
        return res.end(js)
    }

    // Step #2 : Handle Notes
    if (method === "GET" && url === "/notes") {
        res.writeHead(200, { "Content-Type": "application/json" })
        const allNotes = JSON.stringify(notes)
        return res.end(allNotes)
    }

    // Step #3 : Handle Add Note 
    if (method === "POST" && url === "/notes") {
        let body: string = "";
        req.on("data", (chunk: Buffer) => {
            body += chunk.toString();
        })
        req.on("end", () => {
            const parsedBody = JSON.parse(body);
            const newNote: Note = {
                id: ++lastId,
                title: parsedBody.title,
                done: parsedBody.done,
            }

            notes.push(newNote)

            res.writeHead(201, { "Content-Type": "application/json" })
            res.end(JSON.stringify(newNote))
        })
        return;
    }

    //Step #4 : Handle PATCH
    if (method === "PATCH" && url?.startsWith("/notes/")) {
        const urlParts = url.split("/");
        const id = Number(urlParts[2]);

        const note = notes.find((note) => note.id === id);

        if (!note) {
            res.writeHead(404, { "Content-type": "application/json" })
            return res.end(JSON.stringify({ error: "no notes found" }));
        }

        let body: string = "";
        req.on("data", (chunk: Buffer) => {
            body += chunk.toString();
        })

        req.on("end", () => {
            const data = JSON.parse(body);

            if (data.done !== undefined) note.done = data.done;

            res.writeHead(200, { "Content-Type": "application/json" })
            res.end(JSON.stringify(note))
        })
        return
    }

    //Step #5 : Handle PUT
    if (method === "PUT" && url?.startsWith("/notes/")) {
        const urlParts = url.split("/");
        const id = Number(urlParts[2]);
        const noteIndex = notes.findIndex((note) => note.id === id);

        if (noteIndex === -1) {
            res.writeHead(404, { "Content-type": "application/json" })
            return res.end(JSON.stringify({ error: "no notes found" }));
        }

        let body = "";
        req.on("data", (chunk) => {
            body += chunk.toString();
        })

        req.on("end", () => {
            const data = JSON.parse(body);

            notes[noteIndex] = {
                id: id,
                title: data.title,
                done: data.done,
            }

            res.writeHead(200, { "Content-Type": "application/json" })
            res.end(JSON.stringify(notes[noteIndex]));
        })
        return;
    }

    //Step #6 : handle DELETE
    if (method === "DELETE" && url?.startsWith("/notes/")) {
        const urlParts = url.split("/");
        const id = Number(urlParts[2]);
        const noteIndex = notes.findIndex((note) => note.id === id);

        if (noteIndex === -1) {
            res.writeHead(404, { "Content-type": "application/json" })
            return res.end(JSON.stringify({ error: "no notes found" }));
        }

        notes.splice(noteIndex, 1)

        res.writeHead(204)
        res.end()
        return;
    }

    res.writeHead(404, { "Content-Type": "text/plain" })
    return res.end("Not Found")
})

server.listen(8080, () => {
    console.log("server started on port : 8080")
})