execute if entity @s[y=-64,dy=173] run function cavern:go/01
execute if score @s cv_wait matches 0 unless entity @s[tag=cv_s0] if entity @s[x=213,y=166,z=429,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:amethyst_block run function cavern:seal/01
execute if score @s cv_wait matches 0 if entity @s[x=279,y=164,z=476,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:emerald_block run function cavern:go/02
execute if score @s cv_wait matches 0 if entity @s[x=273,y=164,z=476,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:emerald_block run function cavern:go/03
execute if score @s cv_wait matches 0 if entity @s[x=267,y=164,z=476,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:emerald_block run function cavern:go/04
execute if score @s cv_wait matches 0 if entity @s[x=261,y=164,z=476,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:emerald_block run function cavern:go/05
execute if score @s cv_wait matches 0 if entity @s[x=255,y=164,z=476,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:emerald_block run function cavern:go/06
execute if score @s cv_wait matches 0 if entity @s[x=249,y=164,z=476,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:emerald_block run function cavern:go/07
execute if score @s cv_wait matches 0 if entity @s[x=243,y=164,z=476,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:emerald_block run function cavern:go/08
execute if score @s cv_wait matches 0 if entity @s[x=237,y=164,z=476,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:emerald_block run function cavern:go/09
execute if score @s cv_wait matches 0 if entity @s[x=231,y=164,z=476,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:emerald_block run function cavern:go/10
execute if score @s cv_wait matches 0 if entity @s[x=223,y=183,z=345,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:gold_block run function cavern:go/02
execute if score @s cv_clock matches 0 run function cavern:glints/01
