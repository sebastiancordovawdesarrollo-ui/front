function Modal({ children, onClose }){

  return (

    <div style={{
      position:"fixed",
      top:0,
      left:0,
      right:0,
      bottom:0,
      background:"rgba(0,0,0,0.5)"
    }}>

      <div style={{
        background:"#fff",
        padding:"20px",
        margin:"100px auto",
        width:"400px"
      }}>

        <button onClick={onClose}>X</button>

        {children}

      </div>

    </div>

  );

}

export default Modal;