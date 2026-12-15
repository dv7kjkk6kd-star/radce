> **Přestěhováno 14. 12. 2026:** stránka je na webu Rádce: repozitář radce, složka eshop/ (https://dv7kjkk6kd-star.github.io/radce/eshop/). Po python3 site/build.py zkopíruj index.html do ~/Documents/GitHub/radce/eshop/.

> **Pruh webu (15. 12. 2026):** Velké aplikace (kronos, trader-lab, strategy-lab, riziko-portfolia, eshop) mají nahoře tenký pruh s menu svého webu. Vkládá ho `fin-agent/weby.py` (slovník APPS, značky <!--sitebar-->), spouští ho fin-agent build.py i buildy Strategy Labu (zdroj/build_sl.py) a e-shopu (zdroj/site/build.py), které teď zapisují rovnou do stránky na webu. Ruční kopírování už není potřeba. Kronos, Trader lab a Milion pod tlakem se znovu nesestavují (automatika mění jen data).

