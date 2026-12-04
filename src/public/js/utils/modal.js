
const toggleModal = (description) => {
  let modal = document.getElementById("modal-err");
  let textModal = document.getElementById("textmodal");
  let closeBtnModal = document.getElementById("closeBtnModal");
  if(!closeBtnModal) return console.error("closeBtnModal not found");
  if(!modal) return console.error("Modal not found");
  if(!textModal) return console.error("Text Modal not found");

  closeBtnModal.addEventListener("click", () => toggleModal());
  textModal.innerText = description

  modal.classList.toggle("hidden");
};

export default {toggleModal};