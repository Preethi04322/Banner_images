// // const express = require('express');
// // const cors = require('cors');
// // const puppeteer = require('puppeteer');

// // const app = express();
// // app.use(cors());

// // // Use env PORT if available, else default to 3000
// // const PORT = process.env.PORT || 3009;

// // app.get('/api/kiosk-highlights', async (req, res) => {
// //   let browser;
// //   try {
// //     browser = await puppeteer.launch({
// //       headless: 'new',
// //       args: ['--no-sandbox', '--disable-setuid-sandbox'],
// //     });
// //     const page = await browser.newPage();

// //     await page.goto('https://www.library.ln.edu.hk/en/kiosk_highlight', {
// //       waitUntil: 'networkidle2',
// //       timeout: 30000,
// //     });

// //     const images = await page.evaluate(() => {
// //       const imgs = Array.from(document.querySelectorAll('img'));
// //       return imgs
// //         .map(img => {
// //           let src = img.getAttribute('src') || '';
// //           if (src && !src.startsWith('http')) {
// //             src = 'https://www.library.ln.edu.hk' + src;
// //           }
// //           return src;
// //         })
// //         .filter(src => src.includes('highlight') || src.includes('library'));
// //     });

// //     res.json({ images });
// //   } catch (error) {
// //     console.error('Scraping failed:', error);
// //     res.status(500).json({ error: 'Failed to scrape kiosk highlight images' });
// //   } finally {
// //     if (browser) await browser.close();
// //   }
// // });

// // app.listen(PORT, () => {
// //   console.log(` Server running at port ${PORT}`);
// // });


// const express = require('express');
// const cors = require('cors');
// const puppeteer = require('puppeteer-core');
// const chromium = require('@sparticuz/chromium');
// const isLocal = !process.env.K_SERVICE && !process.env.FUNCTION_TARGET; 
// // Cloud Run / Functions set these env vars, so absence means local

// const app = express();
// app.use(cors());

// const PORT = process.env.PORT || 3009;

// app.get('/api/kiosk-highlights', async (req, res) => {
//   let browser;
//   try {
//     if (isLocal) {
//       // Local dev: use full puppeteer (needs "puppeteer" installed)
//       const puppeteerLocal = require('puppeteer');
//       browser = await puppeteerLocal.launch({
//         headless: true,
//         args: ['--no-sandbox', '--disable-setuid-sandbox'],
//       });
//     } else {
//       // Cloud Run: use puppeteer-core + @sparticuz/chromium
//       browser = await puppeteer.launch({
//         args: [
//           ...chromium.args,
//           '--no-sandbox',
//           '--disable-setuid-sandbox',
//           '--disable-dev-shm-usage',
//         ],
//         executablePath: await chromium.executablePath(),
//         headless: true,
//         defaultViewport: chromium.defaultViewport,
//       });
//     }

//     const page = await browser.newPage();

//     await page.goto('https://www.library.ln.edu.hk/en/kiosk_highlight', {
//       waitUntil: 'networkidle2',
//       timeout: 30000,
//     });

//     const images = await page.evaluate(() => {
//       const imgs = Array.from(document.querySelectorAll('img'));
//       return imgs
//         .map(img => {
//           let src = img.getAttribute('src') || '';
//           if (src && !src.startsWith('http')) {
//             src = 'https://www.library.ln.edu.hk' + src;
//           }
//           return src;
//         })
//         .filter(src => src.includes('highlight') || src.includes('library'));
//     });

//     res.json({ images });
//   } catch (error) {
//     console.error('Scraping failed:', error.message, error.stack);
//     res.status(500).json({ error: error.message });
//   } finally {
//     if (browser) await browser.close();
//   }
// });

// app.listen(PORT, () => {
//   console.log(`✅ Server running at port ${PORT} (isLocal=${isLocal})`);
// });


const express = require('express');
const cors = require('cors');
const puppeteer = require('puppeteer');
const chromium = require('@sparticuz/chromium');

const app = express();
app.use(cors());

const PORT = process.env.PORT || 3009;
app.get('/api/kiosk-highlights', async (req, res) => {
  let browser;
  try {
    browser = await puppeteer.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: chromium.headless,
    });

    const page = await browser.newPage();
    await page.goto('https://www.library.ln.edu.hk/en/kiosk_highlight', {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });

    const images = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('img'))
        .map(img => {
          let src = img.getAttribute('src') || '';
          if (src && !src.startsWith('http')) {
            src = 'https://www.library.ln.edu.hk' + src;
          }
          return src;
        })
        .filter(src => src.includes('highlight') || src.includes('library'));
    });

    res.json({ images });
  } catch (err) {
    console.error('Scraping failed:', err);
    res.status(500).json({ error: 'Failed to scrape images' });
  } finally {
    if (browser) await browser.close();
  }
});