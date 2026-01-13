const { ipcRenderer } = require('electron');
console.log('Preload script loaded successfully (Direct mode)');

const api = {
    login: (email, password) => ipcRenderer.invoke('auth:login', { email, password }),
    signup: (username, email, password) => ipcRenderer.invoke('auth:signup', { username, email, password }),
    saveSong: (songData) => ipcRenderer.invoke('songs:save', songData),
    getCommunityTracks: () => ipcRenderer.invoke('songs:getAll')
};

// Expose directly to window since contextIsolation is false
window.authAPI = api;
