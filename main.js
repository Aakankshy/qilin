import { app, protocol, net, BrowserWindow, ipcMain, clipboard } from 'electron';
import fs from 'fs';
import path, { dirname } from 'path';
import sqlite3 from 'sqlite3';

// %APPDATA% (on Windows); all user data stored here
const APPDATA_DATA_DIR = path.join(app.getPath('appData'), 'qilin-app');
const SQL_TABLE_NAME = 'imgs';


/*----------------------\
| SQLITE DB BOILERPLATE |
\----------------------*/


// Function to create our img data table in given db if not already there
function createTables (db) {
  db.run(`
    CREATE TABLE IF NOT EXISTS imgs (
      author TEXT,
      notes TEXT,
      archived BOOLEAN
    )
  `, function(err) {
    if (err) {
      console.error('Error creating table:', err.message);
    }
  });
}

// Initialize database; create if it doesn't exist
const dbPath = path.join(APPDATA_DATA_DIR, 'data', 'imgData.db');
fs.mkdirSync(dirname(dbPath), { recursive: true });

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    createTables(db);
  }
});


/*---------------\
| FILE I/O SETUP |
\---------------*/


// Define "media" protocol for rendering images in renderer
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'media',
    privileges: {
      standard: true,
      secure: true,
      bypassCSP: true,
    }
  }
]);

// 1. DB I/O - add image metadata to DB; query for 'ID' to add to image file path
// 2. File I/O - create directory if doesn't exist; write in image data
//
// Metadata shape is:
// { rowid, 'author': TEXT, ... }
async function addImageFile(ext, imgData) {
  return new Promise((resolve, reject) => {
    // 1. DB I/O  
    db.run(`INSERT INTO imgs (author, notes, archived) VALUES (?, ?, ?)`, ["", "", false], function(err) {
      if (err) {
        console.error('Insertion failed:', err);
      } else {
        const imgID = this.lastID;

        // 2. File I/O
        const filePath = path.join(APPDATA_DATA_DIR, 'images', `image_${imgID}.${ext}`);

        try {
          console.log(filePath);
          fs.mkdirSync(dirname(filePath), { recursive: true });
          fs.writeFileSync(filePath, imgData);
  
          // Return path
          resolve(filePath);
        } catch (error) {
          reject(error);
        }
      }
    });
  });
}


// Reads/interprets clipboard data
// If it is an image (PNG, JPEG, WEBP), adds to storage and returns storage file path
// Otherwise it fails and just prints that out; no return value
async function readFromClipboard () {
  // Get clipboard data interpretations
  const formats = clipboard.availableFormats();

  if (formats.includes('image/png')) {
    // The image can be read as a PNG
    const img = clipboard.readImage();

    return await addImageFile('png', img.toPNG());
  } else if (formats.includes('image/jpeg')) {
    // The image can be read as a JPEG
    const img = clipboard.readImage();

    return await addImageFile('jpeg', img.toJPEG(100));
  } else if (formats.includes('image/webp')) {
    // The image might be a WEBP
    const webpBuffer = clipboard.readBuffer('image/webp');

    if (webpBuffer.length > 0) {
      return await addImageFile('webp', webpBuffer);
    } else {
      console.log('WEBP data found but buffer is empty?');
    }
  } else {
    console.log('No PNG, JPEG, or WEBP images found on clipboard.');
  }
}


// Returns all current image paths in appdata as an array
async function returnAllPaths () {
  try {
    const files = fs.readdirSync(path.join(APPDATA_DATA_DIR, 'images'));
    const sorted = files.sort((a, b) => {
      let numA = Number(a.match(/_(\d+)/)[1]);
      let numB = Number(b.match(/_(\d+)/)[1]);
      return numA - numB;
    });
    
    return sorted.map(file => path.join(APPDATA_DATA_DIR, 'images', file));
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
  }
}

// Returns the name of the image at a given file path;
// need to use 'path' import for extensibility
async function returnNameOnly (event, imgPath) {
  return path.basename(imgPath);
}

// Returns the file path for an image with the given name
// Not defensively programmed; use caution
async function returnPathOfName (event, name) {
  return path.join(APPDATA_DATA_DIR, 'images', name);
}

// Returns all of the metadata of a 

// Deletes the tuple corresponding to a particular file path
async function clearTuple (event, imgPath) {
  // 1. Use file path to get row_id
  const imgBasename = path.basename(imgPath);
  const row_id = Number(imgBasename.match(/_(\d+)/)[1]);

  // 2. Delete this entry from the table
  db.run((`DELETE FROM imgs WHERE rowid = ?`), row_id, function (error) {
    if (error) {
      console.log(error);
    } else {
      // 3. Delete files
      const imgsPath = path.join(APPDATA_DATA_DIR, 'images');
      fs.readdir(imgsPath, (err, files) => {
        if (error) {
          console.log(error);
        } else {
          for (const file of files) {
            if (file === imgBasename) {
              fs.unlink(path.join(imgsPath, file), (error) => {
                if (error) {
                  console.log(error);
                };
              });
            }
          }
        }
      });
    }
  });
}

// Deletes all images in the user directory and clears the DB table
async function clearData () {
  // 1. Clear the database
  db.run((`DELETE FROM imgs`), function (error){
    if (error) {
      console.log(error);
    } else {
      // 2. Delete files
      const imgsPath = path.join(APPDATA_DATA_DIR, 'images');
      fs.readdir(imgsPath, (err, files) => {
        if (error) {
          console.log(error);
        } else {
          for (const file of files) {
            fs.unlink(path.join(imgsPath, file), (error) => {
              if (error) {
                console.log(error);
              };
            });
          }
        }
      });
    }
  });
}


/*---------------------\
| ELECTRON BOILERPLATE |
\---------------------*/


function createWindow() {
  const win = new BrowserWindow({
    width: 1024,
    height: 785,
    webPreferences: {
      nodeIntegration: false, // safer default for modern renderer code
      contextIsolation: true,  // increases renderer security (recommended)
      preload: path.join(import.meta.dirname, 'app', 'preload.js')
    }
  });

  // Load dev URL for development, built file for production
  const startURL = app.isPackaged
    ? `file://${path.join(__dirname, 'build/index.html')}`
    : 'http://localhost:5173';

  win.loadURL(startURL);
}

app.whenReady().then(() => {
  // 2-way IPC communication channels
  ipcMain.handle('clipboard:readClipboard', readFromClipboard);
  ipcMain.handle('fs:getAllPaths', returnAllPaths);
  ipcMain.handle('fs:clearUserData', clearData);
  ipcMain.handle('fs:clearEntry', clearTuple);
  ipcMain.handle('fs:getFileName', returnNameOnly);
  ipcMain.handle('fs:getNamePath', returnPathOfName);

  // "media" protocol handling code; fetches and serves "file://" for it
  protocol.handle('media', async request => {
    const fileName = path.basename(request.url);
    const fullPath = path.join(APPDATA_DATA_DIR, 'images', fileName);

    // console.log('Trying to serve:', fullPath);

    return net.fetch(`file://${fullPath}`);
  });
  createWindow();
}).catch(console.error);

// Quit app when windows close (except on macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  // On macOS, re-create a window if user re-opens from the dock
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});