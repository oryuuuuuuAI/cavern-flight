from pathlib import Path
import re
p=Path('dist')
s=(p/'index.html').read_text()
s=re.sub(r'<script type="module"[^>]*src="([^"]+)"[^>]*></script>',lambda m:'<script type="module">\n'+(p/m.group(1)).read_text().replace('</script','<\\/script')+'\n</script>',s)
s=re.sub(r'<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>',lambda m:'<style>\n'+(p/m.group(1)).read_text()+'\n</style>',s)
Path('deliver').mkdir(exist_ok=True)
license=Path('THIRD_PARTY_three_LICENSE.txt').read_text()
s=s.replace('<!doctype html>', '<!doctype html>\n<!-- Third-party license: '+license+' -->', 1)
Path('deliver/Cavern-Explorer.html').write_text(s)
