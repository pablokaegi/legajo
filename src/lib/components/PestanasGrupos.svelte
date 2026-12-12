<script lang="ts">
  let { id, scrum }: {id?:number; scrum:boolean}=$props();
  const raiz=$derived(id ? '/agrupamientos/'+id : '/agrupamientos');
</script>
<nav aria-label="Trabajo en el aula" class="pestanas print:hidden">
  <a href={raiz} aria-current={!scrum?'page':undefined}>{id?'Equipos':'Agrupamientos'}</a>
  <a href={raiz+'/scrum'} aria-current={scrum?'page':undefined}>Scrum en el aula</a>
</nav>
<style>
  .pestanas{display:flex;gap:1.1rem;border-bottom:1px solid #dacada}
  a{padding:.65rem .3rem;border-bottom:3px solid transparent;font-weight:650;color:#6e5b6e;font-size:.95rem}
  a[aria-current],a:hover{border-color:#78436c;color:#51294f}
  @media print{.pestanas{display:none}}
</style>
