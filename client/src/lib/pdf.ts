import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

/**
 * Renders a DOM element to a PDF and triggers a download — no OS print
 * dialog involved, so there's no browser-injected header/footer (date,
 * page title, URL, page number) the way there is with window.print().
 */
export async function downloadElementAsPdf(element: HTMLElement, filename: string): Promise<void> {
  // Tailwind's reset makes images block-level, and html2canvas measures the
  // text baseline with an inline image in the live document — so every line
  // of text gets drawn a few pixels too low (obvious inside tight pills like
  // the status badge). Undo the reset only for the duration of the capture.
  const baselineFix = document.createElement("style");
  baselineFix.textContent = "img { display: inline-block !important; }";
  document.head.appendChild(baselineFix);

  let canvas: HTMLCanvasElement;
  try {
    canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
    });
  } finally {
    baselineFix.remove();
  }

  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pageWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;
  // JPEG at high quality: the content is mostly flat white with crisp text/
  // lines, so it compresses far better than lossless PNG without visible
  // artifacts, and keeps the downloaded file a reasonable size to email.
  const imgData = canvas.toDataURL("image/jpeg", 0.92);

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 0) {
    position -= pageHeight;
    pdf.addPage();
    pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(filename);
}
