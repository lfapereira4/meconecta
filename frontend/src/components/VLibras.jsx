import { useEffect } from 'react';

const URL_APP = 'https://vlibras.gov.br/app';
let iniciado = false;

// VLibras: tradutor de Português para Libras do Governo Federal (https://vlibras.gov.br).
// O botão aparece no canto da tela; ao clicar, um avatar traduz o texto selecionado.
export default function VLibras() {
  useEffect(() => {
    if (iniciado) return;
    iniciado = true;

    const script = document.createElement('script');
    script.src = `${URL_APP}/vlibras-plugin.js`;
    script.async = true;
    script.onload = () => {
      if (window.VLibras) new window.VLibras.Widget(URL_APP);
    };
    script.onerror = () => {
      // sem internet ou bloqueado: o site continua funcionando normalmente
      iniciado = false;
    };
    document.body.appendChild(script);
  }, []);

  return (
    <div vw="true" className="enabled">
      <div vw-access-button="true" className="active" />
      <div vw-plugin-wrapper="true">
        <div className="vw-plugin-top-wrapper" />
      </div>
    </div>
  );
}
