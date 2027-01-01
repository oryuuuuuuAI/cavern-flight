scoreboard players set @s cv_marks 0
scoreboard players set @s cv_clock 0
function cavern:go/01
tag @s add cv_ready
function cavern:book
tellraw @s ["",{"text":"◆  大穴の探窟記  ","color":"gold","bold":true},{"text":"探窟手帳を右クリックすると駅を選べます。","color":"white"}]
tellraw @s ["",{"text":"後ろの緑の門は各駅へ直行。 ","color":"green"},{"text":"【転移案内】","color":"aqua","clickEvent":{"action":"run_command","value":"/trigger guide"}},{"text":"  /trigger guide","color":"gray"}]
