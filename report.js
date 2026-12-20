/* Report item controller */
const me = Auth.requireAuth();

if (me) {
  renderNav('report');
  
  // Aaj ki date default set karein
  document.getElementById('date').valueAsDate = new Date();

  document.getElementById('reportForm').addEventListener('submit', async e => {
    e.preventDefault();
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.innerText = 'Submitting & Running AI...';
    submitBtn.disabled = true;

    try {
      const imageFile = document.getElementById('image').files[0];
      let image = null;
      if (imageFile) {
        image = await fileToBase64(imageFile);
      }

      // Database mein item save karein
      const item = DB.push(KEYS.ITEMS, {
        userId: me.id,
        reportType: document.getElementById('reportType').value,
        title: document.getElementById('title').value.trim(),
        description: document.getElementById('description').value.trim(),
        category: document.getElementById('category').value,
        color: document.getElementById('color').value.trim(),
        location: document.getElementById('location').value.trim(),
        date: document.getElementById('date').value,
        image: image, 
        status: 'open',
        createdAt: new Date().toISOString()
      });

      // AI Matching Engine chalayein
      let matches = [];
      try {
        if (typeof runMatching === 'function') {
          matches = runMatching(item);
        }
      } catch (aiErr) {
        console.warn("AI matching skip ki gayi:", aiErr);
      }
      
      // SUCCESS MESSAGE (Yeh ab pakka dikhega)
      alert("Success! Your report has been submitted.");
      flash(`Success! Report submitted. We found ${matches.length} potential match(es).`, 'success');
      
      // 2 second baad dashboard par wapas bhej dein (taaki error na aaye)
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 2000);

    } catch (err) { 
      console.error(err);
      alert("Error: " + err.message); 
      flash(err.message, 'error'); 
      submitBtn.innerText = 'Submit Report';
      submitBtn.disabled = false;
    }
  });
}