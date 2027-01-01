execute if entity @s[y=-64,dy=118] run function cavern:go/04
execute if score @s cv_wait matches 0 unless entity @s[tag=cv_s3] if entity @s[x=4859,y=206,z=221,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:amethyst_block run function cavern:seal/04
execute if score @s cv_wait matches 0 if entity @s[x=4875,y=271,z=332,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:diamond_block run function cavern:go/03
execute if score @s cv_wait matches 0 if entity @s[x=4887,y=98,z=193,dx=2,dy=0,dz=2] if block ~ ~-1 ~ minecraft:gold_block run function cavern:go/05
execute if score @s cv_clock matches 0 run function cavern:glints/04
