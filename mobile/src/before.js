/* app.js চলার আগে: স্টোরের নিয়মে অ্যাপে শুধু ছাপা বই; নমুনার শেষ পাতা (PDF-এর দাম আছে) বাদ। */
BP.shop.books.forEach(b => { b.items = b.items.filter(i => i.id.endsWith('hard')); });
BP.shop.books = BP.shop.books.filter(b => b.items.length);
Object.values(BP.previews).forEach(p => { p.captions = p.captions.slice(0, -1); });
