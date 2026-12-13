function openTool(tool) {
  const title = document.getElementById('tool-title');
  const content = document.getElementById('tool-content');
  if (tool === 'compressor') {
    title.textContent = '🗜️ Image Compressor';
    content.innerHTML = `
      <div class="drop-zone" id="drop-zone">📁 Click here to select an image<br>(JPG, PNG, WebP)</div>
      <input type="file" id="file-input" accept="image/*" hidden>
      <div id="compressor-ui" style="display:none">
        <p>Quality: <b id="quality-value">70</b>%</p>
        <input type="range" id="quality" min="10" max="100" value="70">
        <p id="size-info" style="margin:14px 0"></p>
        <img id="preview" style="max-width:100%;max-height:300px;border-radius:10px">
        <br><br>
        <button id="download-btn">⬇️ Download Compressed Image</button>
      </div>`;
    setupCompressor();
} else if (tool === 'png-jpg') {
title.textContent = '🖼️ PNG to JPG';
content.innerHTML = `
  <div class="drop-zone" id="drop-zone2">📁 Click here to select a PNG image</div>
  <input type="file" id="file-input2" accept="image/png" hidden>
  <div id="jpg-ui" style="display:none">
    <p id="jpg-info" style="margin:14px 0"></p>
    <img id="preview2" style="max-width:100%;max-height:300px;border-radius:10px">
    <br><br>
    <button id="download-btn2">⬇️ Download JPG</button>
  </div>`;
setupPngJpg();
} else if (tool === 'png-pdf') {
title.textContent = '📄 PNG to PDF';
content.innerHTML = `
  <div class="drop-zone" id="drop-zone3">📁 Click here to select images<br>(you can select many images together)</div>
  <input type="file" id="file-input3" accept="image/*" multiple hidden>
  <div id="pdf-ui" style="display:none">
    <p id="pdf-info" style="margin:14px 0"></p>
    <button id="create-pdf-btn">📄 Create PDF</button>
  </div>`;
setupPngPdf();
} else if (tool === 'pdf-image') {
title.textContent = '📸 PDF to Image';
content.innerHTML = `
  <div class="drop-zone" id="drop-zone4">📁 Click here to select a PDF file</div>
  <input type="file" id="file-input4" accept="application/pdf" hidden>
  <p id="pdf-image-info" style="margin:14px 0"></p>
  <div id="pages-area"></div>`;
setupPdfImage();
} else if (tool === 'pdf-word') {
title.textContent = '📝 PDF to Word';
content.innerHTML = `
  <div class="drop-zone" id="drop-zone5">📁 Click here to select a PDF file</div>
  <input type="file" id="file-input5" accept="application/pdf" hidden>
  <p id="pdf-word-info" style="margin:14px 0"></p>`;
setupPdfWord();
} else {
    title.textContent = 'Coming soon 🚧';
    content.innerHTML = '<p>We will build this tool next, one by one.</p>';
  }
  document.getElementById('tool-area').scrollIntoView({ behavior: 'smooth' });
}

let originalFile = null;
let compressedBlob = null;
let compressTimer = null;
let compressJob = 0;

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function setupCompressor() {
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  dropZone.onclick = () => fileInput.click();
  fileInput.onchange = () => {
    if (fileInput.files.length) {
      originalFile = fileInput.files[0];
      document.getElementById('compressor-ui').style.display = 'block';
      compressImage();
    }
  };
 document.getElementById('quality').oninput = (e) => {
  document.getElementById('quality-value').textContent = e.target.value;
  clearTimeout(compressTimer);
  compressTimer = setTimeout(compressImage, 250);
};
  document.getElementById('download-btn').onclick = () => {
    if (!compressedBlob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(compressedBlob);
    a.download = 'compressed-' + originalFile.name.replace(/\.[^.]+$/, '') + '.jpg';
    a.click();
  };
}

function compressImage() {
  if (!originalFile) return;
  const job = ++compressJob;
  const quality = document.getElementById('quality').value / 100;
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    canvas.toBlob((blob) => {
      if (job !== compressJob) return;
      compressedBlob = blob;
      document.getElementById('preview').src = URL.createObjectURL(blob);
      const saved = Math.round((1 - blob.size / originalFile.size) * 100);
      document.getElementById('size-info').innerHTML =
        'Original: <b>' + formatSize(originalFile.size) + '</b> → Compressed: <b>' +
        formatSize(blob.size) + '</b> (' + saved + '% smaller)';
    }, 'image/jpeg', quality);
  };
  img.src = URL.createObjectURL(originalFile);
}

let jpgBlob = null;
let jpgName = '';

function setupPngJpg() {
  const dropZone = document.getElementById('drop-zone2');
  const fileInput = document.getElementById('file-input2');
  dropZone.onclick = () => fileInput.click();
  fileInput.onchange = () => {
    if (!fileInput.files.length) return;
    const file = fileInput.files[0];
    jpgName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        jpgBlob = blob;
        document.getElementById('jpg-ui').style.display = 'block';
        document.getElementById('preview2').src = URL.createObjectURL(blob);
        document.getElementById('jpg-info').innerHTML =
          'PNG: <b>' + formatSize(file.size) + '</b> → JPG: <b>' + formatSize(blob.size) + '</b>';
      }, 'image/jpeg', 0.92);
    };
    img.src = URL.createObjectURL(file);
  };
  document.getElementById('download-btn2').onclick = () => {
    if (!jpgBlob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(jpgBlob);
    a.download = jpgName;
    a.click();
  };
}


let pdfFiles = [];

function setupPngPdf() {
  const dropZone = document.getElementById('drop-zone3');
  const fileInput = document.getElementById('file-input3');
  dropZone.onclick = () => fileInput.click();
  fileInput.onchange = () => {
    pdfFiles = Array.from(fileInput.files);
    if (!pdfFiles.length) return;
    document.getElementById('pdf-ui').style.display = 'block';
    document.getElementById('pdf-info').innerHTML =
      '<b>' + pdfFiles.length + ' image(s) selected</b> — each image becomes one PDF page.';
  };
  document.getElementById('create-pdf-btn').onclick = createPdf;
}

function loadImage(file) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.src = URL.createObjectURL(file);
  });
}

async function createPdf() {
  const { jsPDF } = window.jspdf;
  let pdf = null;
  for (const file of pdfFiles) {
    const img = await loadImage(file);
    const orientation = img.width > img.height ? 'landscape' : 'portrait';
    if (!pdf) pdf = new jsPDF({ orientation: orientation, unit: 'mm', format: 'a4' });
    else pdf.addPage('a4', orientation);
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const scale = Math.min((pageW - 20) / img.width, (pageH - 20) / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
   pdf.addImage(img, 'PNG', (pageW - w) / 2, (pageH - h) / 2, w, h);
  }
  pdf.save('images.pdf');
}


pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

function setupPdfImage() {
  const dropZone = document.getElementById('drop-zone4');
  const fileInput = document.getElementById('file-input4');
  dropZone.onclick = () => fileInput.click();
  fileInput.onchange = async () => {
    if (!fileInput.files.length) return;
    const file = fileInput.files[0];
    const info = document.getElementById('pdf-image-info');
    const area = document.getElementById('pages-area');
    info.innerHTML = 'Reading PDF... please wait';
    area.innerHTML = '';

    const data = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: data }).promise;
    info.innerHTML = '<b>' + pdf.numPages + ' page(s) found.</b> Click download under any page.';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;

      const box = document.createElement('div');
      box.style.margin = '20px 0';
      const img = document.createElement('img');
      img.src = canvas.toDataURL('image/png');
      img.style.maxWidth = '100%';
      img.style.maxHeight = '350px';
      img.style.borderRadius = '10px';
      img.style.border = '1px solid #d5deee';
      box.appendChild(img);
      box.appendChild(document.createElement('br'));

      const btnPng = document.createElement('button');
      btnPng.textContent = '⬇️ Page ' + i + ' PNG';
      btnPng.style.margin = '10px 5px';
      btnPng.onclick = () => downloadCanvas(canvas, 'page-' + i + '.png', 'image/png');
      box.appendChild(btnPng);

      const btnJpg = document.createElement('button');
      btnJpg.textContent = '⬇️ Page ' + i + ' JPG';
      btnJpg.style.margin = '10px 5px';
      btnJpg.onclick = () => downloadCanvas(canvas, 'page-' + i + '.jpg', 'image/jpeg');
      box.appendChild(btnJpg);

      area.appendChild(box);
    }
  };
}

function downloadCanvas(canvas, name, type) {
  canvas.toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
  }, type, 0.92);
}


function setupPdfWord() {
  const dropZone = document.getElementById('drop-zone5');
  const fileInput = document.getElementById('file-input5');
  dropZone.onclick = () => fileInput.click();
  fileInput.onchange = async () => {
    if (!fileInput.files.length) return;
    const file = fileInput.files[0];
    const info = document.getElementById('pdf-word-info');
    info.innerHTML = 'Reading PDF text... please wait';

    const data = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: data }).promise;

    let html = '';
    let totalChars = 0;
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      let line = '';
      for (const item of textContent.items) {
        line += item.str + ' ';
        totalChars += item.str.length;
        if (item.hasEOL) {
          html += '<p>' + line.trim() + '</p>';
          line = '';
        }
      }
      if (line.trim()) html += '<p>' + line.trim() + '</p>';
      html += '<br style="page-break-after: always">';
    }

    if (totalChars < 50) {
      info.innerHTML = '⚠️ <b>Almost no text found in this PDF.</b><br>' +
        'This looks like a scanned/handwritten PDF. PDF to Word works only for typed PDFs.';
      return;
    }

    const docHtml = '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
      'xmlns:w="urn:schemas-microsoft-com:office:word">' +
      '<head><meta charset="UTF-8"><title>Converted</title></head>' +
      '<body style="font-family: Arial; font-size: 12pt;">' + html + '</body></html>';
    const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = file.name.replace(/\.[^.]+$/, '') + '.doc';
    a.click();
    info.innerHTML = '✅ <b>Done!</b> Word file downloaded (' + pdf.numPages + ' page(s) converted).';
  };
}


// Auto-open the tool on its own page (body data-tool)
const pageTool = document.body.dataset.tool;
if (pageTool) {
  openTool(pageTool);
}