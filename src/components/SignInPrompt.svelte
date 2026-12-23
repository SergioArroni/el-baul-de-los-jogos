<script lang="ts">
  /** What a screen needs an account for, with the way in right there instead of only saying so. */
  let { text }: { text: string } = $props();
</script>

<div class="empty signin-prompt">
  <p>{text}</p>
  <a class="btn" href="login.html">Entrar o crear cuenta</a>
</div>
