// Basic slideshow + product modal + cart storage
(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  let idx = 0;
  function show(i){
    slides.forEach((s,si)=> s.style.transform = `translateX(${100*(si-i)}%)`);
  }
  if(slides.length) show(0);
  document.querySelectorAll('.slide-nav.next').forEach(b=>b.addEventListener('click',()=>{idx=(idx+1)%slides.length;show(idx)}));
  document.querySelectorAll('.slide-nav.prev').forEach(b=>b.addEventListener('click',()=>{idx=(idx-1+slides.length)%slides.length;show(idx)}));

  // Modal handling
  const modal = document.getElementById('product-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalPrice = document.getElementById('modal-price');
  const modalOptions = document.getElementById('modal-options');
  const addToCartBtn = document.getElementById('add-to-cart');
  const cartKey = 'grannys_cart_v1';

  function getCart(){ try{ return JSON.parse(localStorage.getItem(cartKey)||'[]')}catch(e){return[]} }
  function saveCart(c){ localStorage.setItem(cartKey, JSON.stringify(c)); updateCartCount(); }
  function updateCartCount(){ const btns = document.querySelectorAll('#view-cart'); btns.forEach(b=>b.textContent = `Cart (${getCart().length})`) }
  updateCartCount();

  function openProduct(title,price,optionsHtml){
    modalTitle.textContent = title;
    modalPrice.textContent = `$${Number(price).toFixed(2)}`;
    modalOptions.innerHTML = optionsHtml || '';
    modal.classList.remove('hidden');
    addToCartBtn.onclick = ()=>{
      const options = Array.from(modalOptions.querySelectorAll('input[type=checkbox]:checked')).map(i=>i.value);
      const qty = modalOptions.querySelector('input[name="qty"]') ? Number(modalOptions.querySelector('input[name="qty"]').value||1) : 1;
      const cart = getCart();
      cart.push({title,price,options,qty});
      saveCart(cart);
      modal.classList.add('hidden');
      alert(`${title} added to cart`);
    }
  }

  document.addEventListener('click',e=>{
    const choose = e.target.closest('.choose-btn');
    if(choose){
      const card = choose.closest('.slide, .card, .product-card');
      if(!card) return;
      const title = card.dataset.title || card.getAttribute('data-title') || card.querySelector('h4')?.textContent || 'Item';
      const price = card.dataset.price || card.getAttribute('data-price') || card.querySelector('p')?.textContent?.replace('$','') || '0.00';
      // Build options depending on page
      let optionsHtml = '<label>Quantity <input type="number" name="qty" value="1" min="1" style="width:70px;margin-left:8px"></label>';
      if(card.closest('body').querySelector('.brand')?.textContent?.toLowerCase().includes('drinks')){
        optionsHtml += '<div style="margin-top:8px"><strong>Flavor/Extras</strong><br><label><input type="checkbox" value="Extra Ice"> Extra Ice</label><label style="margin-left:8px"><input type="checkbox" value="Whipped Cream"> Whipped Cream</label></div>'
      } else if(card.closest('body').querySelector('.brand')?.textContent?.toLowerCase().includes('breakfast') || title.toLowerCase().includes('bagel') || title.toLowerCase().includes('sandwich')){
        optionsHtml += '<div style="margin-top:8px"><strong>Add-ins</strong><br><label><input type="checkbox" value="Bacon"> Bacon</label><label style="margin-left:8px"><input type="checkbox" value="Sausage"> Sausage</label><label style="margin-left:8px"><input type="checkbox" value="Egg"> Egg</label><label style="margin-left:8px"><input type="checkbox" value="Cheese"> Cheese</label></div>'
      }
      openProduct(title,price,optionsHtml);
    }
    if(e.target.classList.contains('modal-close')) modal.classList.add('hidden');
  });

  // Close modal on background click
  modal.addEventListener('click', (ev)=>{ if(ev.target===modal) modal.classList.add('hidden'); });

  // Contact form submit (simple)
  const contactForm = document.getElementById('contact-form');
  if(contactForm) contactForm.addEventListener('submit', e=>{ e.preventDefault(); alert('Message sent — we will contact you soon'); contactForm.reset(); });

  // View cart opens a quick list
  document.querySelectorAll('#view-cart').forEach(b=>b.addEventListener('click', ()=>{
    const cart = getCart();
    if(!cart.length) return alert('Cart is empty');
    let txt = 'Cart items:\n';
    cart.forEach((it,i)=>{ txt += `${i+1}. ${it.title} x${it.qty} - $${Number(it.price).toFixed(2)} ${it.options?.length?`(${it.options.join(', ')})`:''}\n`; });
    txt += '\nTo place an order, use the contact form at the bottom of the homepage.';
    alert(txt);
  }));

  // Make slide auto-advance every 5s
  setInterval(()=>{ if(slides.length){ idx=(idx+1)%slides.length; show(idx); } },5000);
})();
