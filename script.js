const socket = io();

const localVideo = document.getElementById("localVideo");
const remoteVideo = document.getElementById("remoteVideo");
const status = document.getElementById("status");

let stream;
let peer;
let room;

const config = {
    iceServers: [
        { urls: "stun:stun.l.google.com:19302" }
    ]
};

// CAMERA
navigator.mediaDevices.getUserMedia({ video: true, audio: true })
.then(s => {
    stream = s;
    localVideo.srcObject = stream;
    status.innerText = "Camera Ready";
})
.catch(err => {
    status.innerText = "Camera Error";
});

// FIND STRANGER
socket.emit("find");

// MATCH
socket.on("match", async (data) => {

    room = data.room;

    peer = new RTCPeerConnection(config);

    stream.getTracks().forEach(t => peer.addTrack(t, stream));

    peer.ontrack = e => {
        remoteVideo.srcObject = e.streams[0];
    };

    peer.onicecandidate = e => {
        if (e.candidate) {
            socket.emit("ice", {
                room,
                candidate: e.candidate
            });
        }
    };

    status.innerText = "Stranger Found";

    if (data.initiator) {
        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);

        socket.emit("offer", { room, offer });
    }
});

// OFFER
socket.on("offer", async data => {

    await peer.setRemoteDescription(data.offer);

    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);

    socket.emit("answer", { room, answer });
});

// ANSWER
socket.on("answer", data => {
    peer.setRemoteDescription(data.answer);
});

// ICE
socket.on("ice", data => {
    peer.addIceCandidate(data.candidate);
});

// NEXT BUTTON
function nextUser() {

    if (peer) {
        peer.close();
        peer = null;
    }

    remoteVideo.srcObject = null;

    socket.emit("find");

    status.innerText = "Searching...";
}

window.nextUser = nextUser;