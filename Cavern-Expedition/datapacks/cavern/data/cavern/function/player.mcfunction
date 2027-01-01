execute unless entity @s[tag=cv_ready] run function cavern:welcome
execute if score @s cv_wait matches 1.. run scoreboard players remove @s cv_wait 1
scoreboard players add @s cv_clock 1
execute if score @s cv_clock matches 12.. run scoreboard players set @s cv_clock 0
execute if score @s guide matches 1.. run function cavern:menu
execute if score @s journal matches 1.. run function cavern:book
execute if score @s lamp matches 1.. run function cavern:lamp
execute if score @s rescue matches 1.. run scoreboard players operation @s dive = @s cv_zone
execute if score @s dive matches 1 run function cavern:go/01
execute if score @s dive matches 2 run function cavern:go/02
execute if score @s dive matches 3 run function cavern:go/03
execute if score @s dive matches 4 run function cavern:go/04
execute if score @s dive matches 5 run function cavern:go/05
execute if score @s dive matches 6 run function cavern:go/06
execute if score @s dive matches 7 run function cavern:go/07
execute if score @s dive matches 8 run function cavern:go/08
execute if score @s dive matches 9 run function cavern:go/09
execute if score @s dive matches 10 run function cavern:go/10
execute if score @s dive matches 11.. run function cavern:menu
execute if score @s guide matches ..-1 run scoreboard players set @s guide 0
execute if score @s dive matches ..-1 run scoreboard players set @s dive 0
execute if score @s rescue matches ..-1 run scoreboard players set @s rescue 0
execute if score @s journal matches ..-1 run scoreboard players set @s journal 0
execute if score @s lamp matches ..-1 run scoreboard players set @s lamp 0
execute if score @s dive matches 11.. run scoreboard players set @s dive 0
execute if score @s cv_wait matches 0 if score @s cv_zone matches 1 run function cavern:station/01
execute if score @s cv_wait matches 0 if score @s cv_zone matches 2 run function cavern:station/02
execute if score @s cv_wait matches 0 if score @s cv_zone matches 3 run function cavern:station/03
execute if score @s cv_wait matches 0 if score @s cv_zone matches 4 run function cavern:station/04
execute if score @s cv_wait matches 0 if score @s cv_zone matches 5 run function cavern:station/05
execute if score @s cv_wait matches 0 if score @s cv_zone matches 6 run function cavern:station/06
execute if score @s cv_wait matches 0 if score @s cv_zone matches 7 run function cavern:station/07
execute if score @s cv_wait matches 0 if score @s cv_zone matches 8 run function cavern:station/08
execute if score @s cv_wait matches 0 if score @s cv_zone matches 9 run function cavern:station/09
execute if score @s cv_wait matches 0 if score @s cv_zone matches 10 run function cavern:station/10
scoreboard players enable @s guide
scoreboard players enable @s dive
scoreboard players enable @s rescue
scoreboard players enable @s journal
scoreboard players enable @s lamp
